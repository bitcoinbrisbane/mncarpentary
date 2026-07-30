import type { BookingRequest, BookingResult, QuoteEstimate, QuoteInput } from './types'

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error ?? `Request failed (${res.status})`)
  }
  return res.json() as Promise<T>
}

export const api = {
  estimate: (input: QuoteInput) => post<QuoteEstimate>('/api/quote/estimate', input),
  book: (request: BookingRequest) => post<BookingResult>('/api/bookings', request),
}

/** Format cents as AUD currency. */
export const formatAud = (cents: number) =>
  new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(cents / 100)
