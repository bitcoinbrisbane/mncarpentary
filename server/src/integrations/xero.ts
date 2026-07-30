import { config, xeroConfigured } from '../config.js';
import type { Customer, QuoteEstimate } from '../types.js';

/**
 * Xero — creates a draft Quote from the customer's fence estimate.
 *
 * Auth: OAuth2 "custom connection" (client-credentials) — no interactive login,
 * ideal for a server. Set XERO_CLIENT_ID / SECRET / TENANT_ID.
 * Docs: https://developer.xero.com/documentation/guides/oauth2/custom-connections
 *
 * STUB mode (no creds) returns a mock quote so the flow is testable.
 */

export interface XeroQuoteResult {
  id: string;
  number: string;
  status: string;
  stub: boolean;
}

async function getAccessToken(): Promise<string> {
  const res = await fetch('https://identity.xero.com/connect/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: config.xero.clientId,
      client_secret: config.xero.clientSecret,
      scope: 'accounting.transactions accounting.contacts',
    }),
  });
  if (!res.ok) throw new Error(`Xero token failed: ${res.status} ${await res.text()}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

export async function createQuote(params: {
  customer: Customer;
  estimate: QuoteEstimate;
}): Promise<XeroQuoteResult> {
  const { customer, estimate } = params;

  if (!xeroConfigured()) {
    return {
      id: `xq_stub_${Date.now()}`,
      number: `QU-STUB-${Math.floor(Date.now() / 1000) % 100000}`,
      status: 'DRAFT',
      stub: true,
    };
  }

  const token = await getAccessToken();
  const headers = {
    Authorization: `Bearer ${token}`,
    'Xero-Tenant-Id': config.xero.tenantId,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  // Xero prices are GST-exclusive per line; Xero recomputes tax itself.
  const payload = {
    Quotes: [
      {
        Contact: { Name: customer.name, EmailAddress: customer.email },
        Date: new Date().toISOString().slice(0, 10),
        Status: 'DRAFT',
        Reference: `Fence quote — ${customer.suburb}`,
        LineItems: estimate.lines.map((l) => ({
          Description: l.description,
          Quantity: l.quantity,
          UnitAmount: l.unitPriceCents / 100,
          AccountCode: config.xero.quoteFeeAccountCode,
        })),
      },
    ],
  };

  const res = await fetch('https://api.xero.com/api.xro/2.0/Quotes', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Xero createQuote failed: ${res.status} ${await res.text()}`);

  const data = (await res.json()) as {
    Quotes: { QuoteID: string; QuoteNumber: string; Status: string }[];
  };
  const q = data.Quotes[0];
  return { id: q.QuoteID, number: q.QuoteNumber, status: q.Status, stub: false };
}
