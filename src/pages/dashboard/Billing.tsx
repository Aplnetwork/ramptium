import { useEffect, useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { SEO } from "@/components/SEO";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { TerminalCard } from "@/components/shared/TerminalCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface SubscriptionRow {
  plan: string;
  status: string;
  monthly_request_limit: number;
  current_period_end?: string | null;
}

function formatNumber(n: number) {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export default function Billing() {
  const { session } = useAuth();
  const [subscription, setSubscription] = useState<SubscriptionRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from("subscriptions_v2" as never)
        .select("plan,status,monthly_request_limit,current_period_end")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!cancelled) {
        setSubscription((data as SubscriptionRow) ?? null);
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const callBillingEndpoint = async (endpoint: string) => {
    if (!session?.access_token) return;
    setActionLoading(true);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { authorization: `Bearer ${session.access_token}` },
      });
      const data = await res.json();
      if (data?.url) window.location.href = data.url;
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <>
      <SEO title="Billing — Console | Ramptium" description="Manage your Ramptium plan, quota, and Stripe billing sessions." />
      <DashboardLayout title="Billing" description="Plan, quota, and billing management." eyebrow="Console / Billing">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
            <TerminalCard title="current-plan">
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Current plan</p>
                    <h2 className="mt-2 text-3xl font-bold capitalize text-foreground">{subscription?.plan ?? "Free"}</h2>
                    <p className="mt-1 text-sm text-muted-foreground capitalize">Status: {subscription?.status ?? "active"}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-secondary/40 p-3">
                    <CreditCard className="h-5 w-5 text-primary" />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border bg-secondary/30 p-4">
                    <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Monthly quota</p>
                    <p className="mt-2 text-xl font-semibold text-foreground">{formatNumber(Number(subscription?.monthly_request_limit ?? 100_000))}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-secondary/30 p-4">
                    <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Period end</p>
                    <p className="mt-2 text-xl font-semibold text-foreground">
                      {subscription?.current_period_end ? new Date(subscription.current_period_end).toLocaleDateString() : "—"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button disabled={actionLoading} onClick={() => callBillingEndpoint("/api/billing/create-checkout-session")} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    Upgrade plan
                  </Button>
                  <Button disabled={actionLoading} onClick={() => callBillingEndpoint("/api/billing/create-customer-portal-session")} variant="outline">
                    Manage billing
                  </Button>
                </div>
              </div>
            </TerminalCard>

            <TerminalCard title="billing-policy">
              <div className="space-y-4 text-sm text-muted-foreground">
                <p>Ramptium enforces usage through monthly quota checks before requests enter the routing engine.</p>
                <p>Successful upgrades are synced from Stripe into <span className="font-mono text-foreground">subscriptions_v2</span>.</p>
                <p>When a plan reaches its monthly limit, the API returns a clear quota response instead of silent overages.</p>
              </div>
            </TerminalCard>
          </div>
        )}
      </DashboardLayout>
    </>
  );
}
