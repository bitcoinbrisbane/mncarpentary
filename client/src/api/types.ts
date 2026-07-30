/** Mirrors server/src/types.ts — keep in sync. */

export type FenceType = 'colorbond' | 'timber' | 'aluminium' | 'chainlink'
export type FenceHeight = 1.2 | 1.5 | 1.8 | 2.1

export interface QuoteInput {
  lengthMeters: number
  fenceType: FenceType
  heightMeters: FenceHeight
  gates: number
  removeExisting: boolean
}

export interface QuoteLine {
  description: string
  quantity: number
  unit: string
  unitPriceCents: number
  totalCents: number
}

export interface QuoteEstimate {
  input: QuoteInput
  lines: QuoteLine[]
  subtotalCents: number
  gstCents: number
  totalCents: number
  currency: string
  disclaimer: string
}

export interface Customer {
  name: string
  email: string
  phone: string
  addressLine: string
  suburb: string
  postcode: string
}

export interface BookingRequest {
  customer: Customer
  quoteInput: QuoteInput
  preferredDateTime: string
  notes?: string
  paymentToken?: string
}

export interface BookingResult {
  bookingId: string
  payment: { id: string; status: string; amountCents: number; stub: boolean }
  xeroQuote: { id: string; number: string; status: string; stub: boolean }
  calendarEvent: { id: string; webLink: string; stub: boolean }
  estimate: QuoteEstimate
}
