/**
 * Shared domain types for the MN Carpentry API.
 * Keep this in sync with `client/src/api/types.ts`.
 */

export type FenceType = 'colorbond' | 'timber' | 'aluminium' | 'chainlink';
export type FenceHeight = 1.2 | 1.5 | 1.8 | 2.1;

export interface QuoteInput {
  lengthMeters: number;
  fenceType: FenceType;
  heightMeters: FenceHeight;
  gates: number;
  removeExisting: boolean;
}

export interface QuoteLine {
  description: string;
  quantity: number;
  unit: string;
  unitPriceCents: number;
  totalCents: number;
}

export interface QuoteEstimate {
  input: QuoteInput;
  lines: QuoteLine[];
  subtotalCents: number;
  gstCents: number;
  totalCents: number;
  currency: string;
  /** Non-binding indicative estimate — a booked site visit produces the real quote. */
  disclaimer: string;
}

export interface Customer {
  name: string;
  email: string;
  phone: string;
  addressLine: string;
  suburb: string;
  postcode: string;
}

export interface BookingRequest {
  customer: Customer;
  quoteInput: QuoteInput;
  /** ISO date-time the customer wants the on-site measure & quote. */
  preferredDateTime: string;
  notes?: string;
  /** Stripe PaymentMethod / PaymentIntent id collected client-side. */
  paymentToken?: string;
}

export interface BookingResult {
  bookingId: string;
  payment: { id: string; status: string; amountCents: number; stub: boolean };
  xeroQuote: { id: string; number: string; status: string; stub: boolean };
  calendarEvent: { id: string; webLink: string; stub: boolean };
  estimate: QuoteEstimate;
}
