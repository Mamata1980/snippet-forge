import Stripe from 'stripe';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

export const stripe = stripeSecretKey
  ? new Stripe(stripeSecretKey, {
      apiVersion: '2023-10-16' as any, // standard API version
    })
  : null;

// The Stripe price ID for the Pro plan
export const STRIPE_PRO_PRICE_ID = process.env.STRIPE_PRO_PRICE_ID || 'price_1pro_plan';
export const IS_STRIPE_CONFIGURED = !!stripeSecretKey;
