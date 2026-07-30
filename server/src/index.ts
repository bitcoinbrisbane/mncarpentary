import cors from 'cors';
import express from 'express';
import { config, o365Configured, stripeConfigured, xeroConfigured } from './config.js';
import { bookingsRouter } from './routes/bookings.js';
import { quoteRouter } from './routes/quote.js';

const app = express();

app.use(cors({ origin: config.clientOrigin }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    integrations: {
      stripe: stripeConfigured() ? 'live' : 'stub',
      xero: xeroConfigured() ? 'live' : 'stub',
      o365: o365Configured() ? 'live' : 'stub',
    },
  });
});

app.use('/api/quote', quoteRouter);
app.use('/api/bookings', bookingsRouter);

// Central error handler.
app.use(
  (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[error]', err);
    res.status(500).json({ error: 'Internal server error', message: (err as Error).message });
  },
);

app.listen(config.port, () => {
  console.log(`MN Carpentry API listening on http://localhost:${config.port}`);
  console.log(
    `Integrations — stripe:${stripeConfigured() ? 'live' : 'stub'} ` +
      `xero:${xeroConfigured() ? 'live' : 'stub'} o365:${o365Configured() ? 'live' : 'stub'}`,
  );
});
