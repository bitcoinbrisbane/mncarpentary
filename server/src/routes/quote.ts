import { Router } from 'express';
import { estimateQuote } from '../domain/pricing.js';
import { quoteInputSchema } from '../schemas.js';

export const quoteRouter = Router();

/** POST /api/quote/estimate — instant, non-binding self-quote. */
quoteRouter.post('/estimate', (req, res) => {
  const parsed = quoteInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid quote input', details: parsed.error.flatten() });
  }
  res.json(estimateQuote(parsed.data));
});
