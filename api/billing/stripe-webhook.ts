import type { VercelRequest, VercelResponse } from "@vercel/node";
import Stripe from "stripe";
import { Readable } from "node:stream";
import { supabaseAdmin } from "../../src/backend/lib/db/supabaseAdmin";

export const config = {
  api: {
    bodyParser: false,
  },
};

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

async function readRawBody(req: VercelRequest): Promise<Buffer> {
  const chunks: Buffer[] = [];

  for await (const chunk of req as unknown as Readable) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  return Buffer.concat(chunks);
}

function getPlanFromSubscription(subscription: Stripe.Subscription): string {
  const nickname = subscription.items.data[0]?.price?.nickname;
  return nickname?.toLowerCase() || subscription.metadata.plan || "growth";
}

function getMonthlyLimit(subscription: Stripe.Subscription): number {
  return Number(subscription.metadata.monthly_request_limit || 25_000_000);
}

function getCustomerId(subscription: Stripe.Subscription): string {
  return typeof subscription.customer === "string"
    ? subscription.customer
    : subscription.customer.id;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "method_not_allowed" });
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return res.status(500).json({ error: "missing_stripe_secret_key" });
  }

  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    return res.status(500).json({ error: "missing_stripe_webhook_secret" });
  }

  const signature = req.headers["stripe-signature"];

  if (!signature || Array.isArray(signature)) {
    return res.status(400).json({ error: "missing_stripe_signature" });
  }

  let event: Stripe.Event;

  try {
    const rawBody = await readRawBody(req);

    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid webhook";
    return res.status(400).json({
      error: "invalid_webhook_signature",
      message,
    });
  }

  try {
    if (
      event.type === "customer.subscription.created" ||
      event.type === "customer.subscription.updated"
    ) {
      const subscription = event.data.object as Stripe.Subscription;

      const organizationId = subscription.metadata.organization_id;

      if (!organizationId) {
        return res.status(400).json({ error: "missing_organization_id" });
      }

      const plan = getPlanFromSubscription(subscription);
      const monthlyRequestLimit = getMonthlyLimit(subscription);
      const stripeCustomerId = getCustomerId(subscription);

      const { error } = await supabaseAdmin.from("subscriptions_v2").upsert(
        {
          organization_id: organizationId,
          stripe_subscription_id: subscription.id,
          stripe_customer_id: stripeCustomerId,
          plan,
          status: subscription.status,
          monthly_request_limit: monthlyRequestLimit,
          current_period_end: new Date(
            subscription.current_period_end * 1000
          ).toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "stripe_subscription_id",
        }
      );

      if (error) {
        console.error("Subscription upsert failed:", error);
        return res.status(500).json({ error: "subscription_sync_failed" });
      }
    }

    if (event.type === "customer.subscription.deleted") {
      const subscription = event.data.object as Stripe.Subscription;

      const { error } = await supabaseAdmin
        .from("subscriptions_v2")
        .update({
          status: "canceled",
          updated_at: new Date().toISOString(),
        })
        .eq("stripe_subscription_id", subscription.id);

      if (error) {
        console.error("Subscription cancel sync failed:", error);
        return res.status(500).json({ error: "subscription_cancel_sync_failed" });
      }
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Stripe webhook sync failed:", error);
    return res.status(500).json({ error: "webhook_sync_failed" });
  }
}
