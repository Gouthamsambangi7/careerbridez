// api/create-checkout-session.js
import Stripe from 'stripe';
import { supabaseAdmin } from '../lib/supabaseAdmin';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export default async function handler(req, res){
  if (req.method !== 'POST') return res.status(405).end();
  const { planSlug, userId } = req.body;
  if (!planSlug || !userId) return res.status(400).json({ error: 'Missing' });

  // lookup plan
  const { data: plan } = await supabaseAdmin.from('plans').select('*').eq('slug', planSlug).maybeSingle();
  if (!plan || !plan.stripe_price_id) return res.status(400).json({ error: 'Plan not configured' });

  // ensure stripe customer exists
  const { data: profile } = await supabaseAdmin.from('profiles').select('id, email, stripe_customer_id').eq('id', userId).maybeSingle();
  let customerId = profile?.stripe_customer_id;
  if (!customerId) {
    const customer = await stripe.customers.create({ email: profile?.email });
    customerId = customer.id;
    await supabaseAdmin.from('profiles').update({ stripe_customer_id: customerId }).eq('id', userId);
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: customerId,
    line_items: [{ price: plan.stripe_price_id, quantity: 1 }],
    billing_address_collection: 'required',
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/account?session=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/account?session=cancel`
  });

  res.json({ url: session.url });
}
