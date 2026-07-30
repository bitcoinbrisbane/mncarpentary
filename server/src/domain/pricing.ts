import { config } from '../config.js';
import type { FenceType, QuoteEstimate, QuoteInput, QuoteLine } from '../types.js';

/**
 * Indicative pricing model for the self-quote calculator.
 *
 * ⚠️  PLACEHOLDER RATES — tune these with MN Carpentry's real supply + labour
 *     costs before go-live. All values are AUD cents, GST-exclusive.
 */

/** Supply + install per linear metre, at the base 1.8m height. */
const RATE_PER_METRE_CENTS: Record<FenceType, number> = {
  colorbond: 12000, // $120/m
  timber: 15000, // $150/m
  aluminium: 22000, // $220/m
  chainlink: 8000, // $80/m
};

/** Height multiplier relative to the 1.8m base rate. */
const HEIGHT_MULTIPLIER: Record<number, number> = {
  1.2: 0.8,
  1.5: 0.9,
  1.8: 1.0,
  2.1: 1.2,
};

const GATE_PRICE_CENTS: Record<FenceType, number> = {
  colorbond: 45000, // $450 per gate
  timber: 55000,
  aluminium: 70000,
  chainlink: 30000,
};

/** Removal & disposal of existing fencing, per metre. */
const REMOVAL_PER_METRE_CENTS = 3500; // $35/m

const round = (n: number) => Math.round(n);

export function estimateQuote(input: QuoteInput): QuoteEstimate {
  const { lengthMeters, fenceType, heightMeters, gates, removeExisting } = input;

  const lines: QuoteLine[] = [];

  const metreRate = round(RATE_PER_METRE_CENTS[fenceType] * (HEIGHT_MULTIPLIER[heightMeters] ?? 1));
  lines.push({
    description: `${labelForType(fenceType)} fence supply & install (${heightMeters}m high)`,
    quantity: lengthMeters,
    unit: 'm',
    unitPriceCents: metreRate,
    totalCents: round(metreRate * lengthMeters),
  });

  if (gates > 0) {
    const gateRate = GATE_PRICE_CENTS[fenceType];
    lines.push({
      description: `${labelForType(fenceType)} gate (supply & install)`,
      quantity: gates,
      unit: 'ea',
      unitPriceCents: gateRate,
      totalCents: round(gateRate * gates),
    });
  }

  if (removeExisting) {
    lines.push({
      description: 'Removal & disposal of existing fence',
      quantity: lengthMeters,
      unit: 'm',
      unitPriceCents: REMOVAL_PER_METRE_CENTS,
      totalCents: round(REMOVAL_PER_METRE_CENTS * lengthMeters),
    });
  }

  const subtotalCents = lines.reduce((sum, l) => sum + l.totalCents, 0);
  const gstCents = round(subtotalCents * config.business.gstRate);
  const totalCents = subtotalCents + gstCents;

  return {
    input,
    lines,
    subtotalCents,
    gstCents,
    totalCents,
    currency: config.business.currency.toUpperCase(),
    disclaimer:
      'This is an indicative estimate only, based on the information provided. ' +
      'A booked on-site measure produces your formal, fixed quote.',
  };
}

function labelForType(t: FenceType): string {
  return { colorbond: 'Colorbond', timber: 'Timber', aluminium: 'Aluminium', chainlink: 'Chain-link' }[t];
}
