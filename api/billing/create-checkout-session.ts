import type { VercelRequest, VercelResponse } from '@vercel/node'
import { supabaseAdmin } from '../../src/backend/lib/db/supabaseAdmin'
import { stripeRequest } from '../../src/backend/lib/billing/stripeRest'

const DEFAULT_GROWTH_LIMIT = '25000000'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' })

  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: 'unauthorized' })

  if (!process.env.APP_URL) return res.status(500).json({ error: 'missing_app_url' })
  if (!process.env.STRIPE_GROWTH_PRICE_ID) return res.status(500).json({ error: 'missing_growth_price' })

  const { data: user } = await supabaseAdmin.auth.getUser(token)
  if (!user?.user) return res.status(401).json({ error: 'invalid_session' })

  const { data: org } = await supabaseAdmin
    .from('organizations')
    .select('id,stripe_customer_id')
    .eq('owner_user_id', user.user.id)
    .maybeSingle()

  if (!org) return res.status(400).json({ error: 'no_organization' })

  let customerId = org.stripe_customer_id

  if (!customerId) {
    const customer = await stripeRequest<{ id: string }>('/customers', new URLSearchParams({
      email: user.user.email || '',
      'metadata[organization_id]': org.id,
      'metadata[user_id]': user.user.id,
    }))

    customerId = customer.id

    await supabaseAdmin
      .from('organizations')
      .update({ stripe_customer_id: customerId })
      .eq('id', org.id)
  }

  const appUrl = process.env.APP_URL.replace(/\/$/, '')
  const session = await stripeRequest<{ url: string }>('/checkout/sessions', new URLSearchParams({
    mode: 'subscription',
    customer: customerId,
    success_url: `${appUrl}/app/billing?checkout=success`,
    cancel_url: `${appUrl}/app/billing?checkout=cancelled`,
    'line_items[0][price]': process.env.STRIPE_GROWTH_PRICE_ID,
    'line_items[0][quantity]': '1',
    'subscription_data[metadata][organization_id]': org.id,
    'subscription_data[metadata][monthly_request_limit]': DEFAULT_GROWTH_LIMIT,
    'metadata[organization_id]': org.id,
  }))

  res.json({ url: session.url })
}
