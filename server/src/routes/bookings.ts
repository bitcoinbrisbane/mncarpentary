import { Router } from 'express';
import { config } from '../config.js';
import { estimateQuote } from '../domain/pricing.js';
import { chargeQuoteFee } from '../integrations/stripe.js';
import { createSiteVisitEvent } from '../integrations/o365.js';
import { createQuote } from '../integrations/xero.js';
import { bookingRequestSchema } from '../schemas.js';
import type { BookingResult } from '../types.js';

export const bookingsRouter = Router();

/**
 * POST /api/bookings — the "real quote" flow.
 *
 * Orchestrates, in order:
 *   1. Charge the $200 quote fee (Stripe).
 *   2. Create a draft Quote in Xero.
 *   3. Create the on-site measure calendar invite (O365 / Graph).
 *
 * Payment is taken first: if it fails we never book the job. Steps 2–3 run
 * after a successful charge. Each integration falls back to STUB mode when its
 * credentials are absent, so the endpoint works end-to-end in development.
 */
bookingsRouter.post('/', async (req, res, next) => {
  const parsed = bookingRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid booking request', details: parsed.error.flatten() });
  }
  const booking = parsed.data;

  try {
    const estimate = estimateQuote(booking.quoteInput);

    // 1. Payment — hard gate. Any failure aborts before we create records.
    const payment = await chargeQuoteFee({
      amountCents: config.business.quoteFeeCents,
      paymentToken: booking.paymentToken,
      customerEmail: booking.customer.email,
      description: `MN Carpentry — fence quote fee (${booking.customer.suburb})`,
    });
    if (payment.status !== 'succeeded' && payment.status !== 'requires_capture') {
      return res.status(402).json({ error: 'Payment not completed', payment });
    }

    // 2 & 3. Create the Xero quote and the calendar invite.
    const [xeroQuote, calendarEvent] = await Promise.all([
      createQuote({ customer: booking.customer, estimate }),
      createSiteVisitEvent(booking),
    ]);

    const result: BookingResult = {
      bookingId: `bk_${Date.now()}`,
      payment,
      xeroQuote,
      calendarEvent,
      estimate,
    };
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});
