import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { stripe, IS_STRIPE_CONFIGURED } from '@/lib/stripe';

export async function POST(req: Request) {
  let event: any;
  const payloadText = await req.text();

  try {
    if (IS_STRIPE_CONFIGURED && stripe) {
      const sig = req.headers.get('stripe-signature') || '';
      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

      if (!webhookSecret) {
        return NextResponse.json(
          { error: 'Webhook secret is not configured' },
          { status: 400 }
        );
      }

      event = stripe.webhooks.constructEvent(payloadText, sig, webhookSecret);
    } else {
      // Simulation mode
      const parsedBody = JSON.parse(payloadText);
      
      // Verify this is indeed a simulated webhook request
      if (parsedBody.isSimulation !== true) {
        return NextResponse.json({ error: 'Signature verification failed' }, { status: 400 });
      }

      event = parsedBody.event;
    }

    const session = event.data.object;

    // Handle event types
    switch (event.type) {
      case 'checkout.session.completed': {
        const userId = session.metadata?.userId;
        const stripeCustomerId = session.customer;
        const stripeSubscriptionId = session.subscription;

        if (!userId) {
          console.warn('Webhook: checkout.session.completed received, but no userId in metadata');
          break;
        }

        // Update database
        db.prepare(
          `UPDATE users 
           SET plan = 'pro', stripe_customer_id = ?, stripe_subscription_id = ? 
           WHERE id = ?`
        ).run(
          stripeCustomerId || 'simulated_customer',
          stripeSubscriptionId || 'simulated_subscription',
          parseInt(userId)
        );

        console.log(`User ${userId} upgraded to PRO plan via webhook.`);
        break;
      }

      case 'customer.subscription.deleted': {
        const stripeSubscriptionId = session.id;

        // Find user by subscription ID
        const user = db
          .prepare('SELECT id FROM users WHERE stripe_subscription_id = ?')
          .get(stripeSubscriptionId) as { id: number } | undefined;

        if (user) {
          db.prepare(
            `UPDATE users 
             SET plan = 'free', stripe_subscription_id = NULL 
             WHERE id = ?`
          ).run(user.id);
          console.log(`User ${user.id} downgraded to FREE plan via subscription deletion.`);
        }
        break;
      }

      default:
        console.log(`Unhandled webhook event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error('Webhook error:', err);
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

