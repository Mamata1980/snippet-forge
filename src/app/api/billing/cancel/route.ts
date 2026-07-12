import { NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { db } from '@/lib/db';
import { stripe, IS_STRIPE_CONFIGURED } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the user record from the DB to find subscription ID
    const dbUser = db.prepare('SELECT stripe_subscription_id FROM users WHERE id = ?').get(user.id) as any;

    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (IS_STRIPE_CONFIGURED && stripe && dbUser.stripe_subscription_id) {
      // In real Stripe: cancel subscription at period end (or delete)
      await stripe.subscriptions.cancel(dbUser.stripe_subscription_id);
    }

    // Webhook should handle the event, but we immediately cancel it locally as well for a snappy UI or as fallback
    db.prepare(
      `UPDATE users 
       SET plan = 'free', stripe_subscription_id = NULL 
       WHERE id = ?`
    ).run(user.id);

    console.log(`User ${user.id} cancelled subscription manually.`);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Cancellation error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
