import { z } from 'zod';

export const quoteInputSchema = z.object({
  lengthMeters: z.number().positive().max(1000),
  fenceType: z.enum(['colorbond', 'timber', 'aluminium', 'chainlink']),
  heightMeters: z.union([z.literal(1.2), z.literal(1.5), z.literal(1.8), z.literal(2.1)]),
  gates: z.number().int().min(0).max(20),
  removeExisting: z.boolean(),
});

export const customerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(6),
  addressLine: z.string().min(1),
  suburb: z.string().min(1),
  postcode: z.string().min(3),
});

export const bookingRequestSchema = z.object({
  customer: customerSchema,
  quoteInput: quoteInputSchema,
  preferredDateTime: z.string().datetime(),
  notes: z.string().max(2000).optional(),
  paymentToken: z.string().optional(),
});
