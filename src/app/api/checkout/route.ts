import { NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { stripe, STRIPE_PRO_PRICE_ID, IS_STRIPE_CONFIGURED } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { origin } = new URL(req.url);

    if (IS_STRIPE_CONFIGURED && stripe) {
      // Create Stripe checkout session
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price: STRIPE_PRO_PRICE_ID,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: `${origin}/dashboard?checkout_success=true`,
        cancel_url: `${origin}/dashboard?checkout_cancel=true`,
        customer_email: user.email,
        metadata: {
          userId: user.id.toString(),
          plan: 'pro',
        },
      });

      return NextResponse.json({ url: session.url });
    } else {
      // Stripe is not configured: redirect to simulation UI
      return NextResponse.json({
        url: `/dashboard?simulate_upgrade=true`,
        simulated: true,
      });
    }
  } catch (error: any) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
