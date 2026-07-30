import 'dotenv/config';

/** Centralised, typed access to environment configuration. */
export const config = {
  port: Number(process.env.PORT ?? 4000),
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',

  business: {
    quoteFeeCents: Number(process.env.QUOTE_FEE_AUD_CENTS ?? 20000),
    gstRate: Number(process.env.GST_RATE ?? 0.1),
    currency: 'aud',
  },

  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY ?? '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? '',
  },

  xero: {
    clientId: process.env.XERO_CLIENT_ID ?? '',
    clientSecret: process.env.XERO_CLIENT_SECRET ?? '',
    tenantId: process.env.XERO_TENANT_ID ?? '',
    quoteFeeAccountCode: process.env.XERO_QUOTE_FEE_ACCOUNT_CODE ?? '200',
  },

  o365: {
    tenantId: process.env.O365_TENANT_ID ?? '',
    clientId: process.env.O365_CLIENT_ID ?? '',
    clientSecret: process.env.O365_CLIENT_SECRET ?? '',
    organiserUpn: process.env.O365_ORGANISER_UPN ?? '',
  },
} as const;

/** True when an integration has no credentials and should run in stub mode. */
export const stripeConfigured = () => Boolean(config.stripe.secretKey);
export const xeroConfigured = () =>
  Boolean(config.xero.clientId && config.xero.clientSecret && config.xero.tenantId);
export const o365Configured = () =>
  Boolean(config.o365.tenantId && config.o365.clientId && config.o365.clientSecret);
