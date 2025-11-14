// api/webhooks/stripe.js
import Stripe from 'stripe';
import { buffer } from 'micro';
import { supabaseAdmin } from '../../lib/supabaseAdmin';

export const config = { api: { bodyParser: false } };

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export default async function handler(req, res){
  const raw = await buffer(req);
  const sig = req.headers['stripe-signature'];
  let event;
  try { event = stripe.webhooks.constructEvent(raw, sig, process.env.STRIPE_WEBHOOK_SECRET); }
  catch (e) { return res.status(400).send(`Webhook error: ${e.message}`); }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const cust = session.customer;
      // find profile by stripe_customer_id or email fallback
      let { data: profile } = await supabaseAdmin.from('profiles').select('id').eq('stripe_customer_id', cust).maybeSingle();
      if (!profile && session.customer_details?.email) {
        const { data: p } = await supabaseAdmin.from('profiles').select('id').eq('email', session.customer_details.email).maybeSingle();
        profile = p;
      }
      if (profile?.id) {
        // update profile plan info
        await supabaseAdmin.from('profiles').update({
          stripe_customer_id: cust,
          plan: 'pro',
          plan_started_at: new Date().toISOString()
        }).eq('id', profile.id);
      }
    }

    if (event.type === 'invoice.payment_succeeded' || event.type === 'customer.subscription.updated') {
      const sub = event.data.object;
      const customerId = sub.customer || sub.customer_id;
      const periodEnd = sub.current_period_end ? new Date(sub.current_period_end * 1000).toISOString() : null;
      if (customerId && periodEnd) {
        const { data: profile } = await supabaseAdmin.from('profiles').select('id').eq('stripe_customer_id', customerId).maybeSingle();
        if (profile?.id) {
          await supabaseAdmin.from('profiles').update({ plan_expires_at: periodEnd }).eq('id', profile.id);
        }
      }
    }
  } catch (err) { console.error(err); }

  res.json({ received: true });
}
