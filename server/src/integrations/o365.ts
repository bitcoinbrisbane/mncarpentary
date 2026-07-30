import { config, o365Configured } from '../config.js';
import type { BookingRequest } from '../types.js';

/**
 * Microsoft 365 / Graph — creates the on-site measure calendar event and
 * sends an invite to the customer.
 *
 * Auth: Azure AD app registration with application permission
 * `Calendars.ReadWrite` (admin-consented), client-credentials flow.
 * The event is created on the organiser mailbox (O365_ORGANISER_UPN).
 * Docs: https://learn.microsoft.com/graph/api/user-post-events
 *
 * STUB mode (no creds) returns a mock event.
 */

export interface CalendarEventResult {
  id: string;
  webLink: string;
  stub: boolean;
}

async function getAccessToken(): Promise<string> {
  const res = await fetch(
    `https://login.microsoftonline.com/${config.o365.tenantId}/oauth2/v2.0/token`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: config.o365.clientId,
        client_secret: config.o365.clientSecret,
        scope: 'https://graph.microsoft.com/.default',
      }),
    },
  );
  if (!res.ok) throw new Error(`O365 token failed: ${res.status} ${await res.text()}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

export async function createSiteVisitEvent(
  booking: BookingRequest,
): Promise<CalendarEventResult> {
  const { customer, preferredDateTime, notes } = booking;

  if (!o365Configured()) {
    return { id: `evt_stub_${Date.now()}`, webLink: 'https://outlook.office365.com/stub', stub: true };
  }

  const start = new Date(preferredDateTime);
  const end = new Date(start.getTime() + 45 * 60 * 1000); // 45-minute measure

  const event = {
    subject: `Fence measure & quote — ${customer.name}`,
    body: {
      contentType: 'HTML',
      content:
        `On-site measure for a ${booking.quoteInput.fenceType} fence ` +
        `(~${booking.quoteInput.lengthMeters}m).<br/>` +
        `${customer.addressLine}, ${customer.suburb} ${customer.postcode}<br/>` +
        `Phone: ${customer.phone}<br/>${notes ? `Notes: ${notes}` : ''}`,
    },
    start: { dateTime: start.toISOString(), timeZone: 'AUS Eastern Standard Time' },
    end: { dateTime: end.toISOString(), timeZone: 'AUS Eastern Standard Time' },
    location: { displayName: `${customer.addressLine}, ${customer.suburb} ${customer.postcode}` },
    attendees: [
      { emailAddress: { address: customer.email, name: customer.name }, type: 'required' },
    ],
  };

  const res = await fetch(
    `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(config.o365.organiserUpn)}/events`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${await getAccessToken()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(event),
    },
  );
  if (!res.ok) throw new Error(`O365 createEvent failed: ${res.status} ${await res.text()}`);

  const data = (await res.json()) as { id: string; webLink: string };
  return { id: data.id, webLink: data.webLink, stub: false };
}
