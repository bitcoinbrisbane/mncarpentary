import { config, stripeConfigured } from '../config.js';

/**
 * Stripe — collects the $200 quote fee.
 *
 * Two supported models:
 *  1. Stripe directly (this module) — recommended, most control.
 *  2. Xero-managed Stripe: if you'd rather have Xero take the payment against
 *     the invoice, skip this and use a Xero "online invoice" payment link
 *     instead (see integrations/xero.ts notes). Xero settles Stripe under the
 *     hood, so funds still land via Stripe either way.
 *
 * When STRIPE_SECRET_KEY is unset we run in STUB mode and return a mock
 * successful charge so the whole flow is testable without keys.
 */

export interface ChargeResult {
  id: string;
  status: string;
  amountCents: number;
  stub: boolean;
}

export async function chargeQuoteFee(params: {
  amountCents: number;
  paymentToken?: string;
  customerEmail: string;
  description: string;
}): Promise<ChargeResult> {
  if (!stripeConfigured()) {
    return {
      id: `pi_stub_${Date.now()}`,
      status: 'succeeded',
      amountCents: params.amountCents,
      stub: true,
    };
  }

  // TODO: swap this fetch for the official `stripe` SDK if you prefer.
  // Confirms a PaymentIntent using the client-collected payment method.
  const body = new URLSearchParams({
    amount: String(params.amountCents),
    currency: config.business.currency,
    description: params.description,
    'automatic_payment_methods[enabled]': 'true',
    'automatic_payment_methods[allow_redirects]': 'never',
    confirm: 'true',
    receipt_email: params.customerEmail,
  });
  if (params.paymentToken) body.set('payment_method', params.paymentToken);

  const res = await fetch('https://api.stripe.com/v1/payment_intents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.stripe.secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });

  if (!res.ok) {
    throw new Error(`Stripe charge failed: ${res.status} ${await res.text()}`);
  }
  const pi = (await res.json()) as { id: string; status: string; amount: number };
  return { id: pi.id, status: pi.status, amountCents: pi.amount, stub: false };
}
