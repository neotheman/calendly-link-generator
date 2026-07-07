const { EVENT_TYPES } = require('../config');

class CalendlyError extends Error {}

async function generateSingleUseLink(key) {
  const eventType = EVENT_TYPES.find((e) => e.key === key);
  if (!eventType) {
    throw new CalendlyError(`Unknown event type key: ${key}`);
  }
  if (!eventType.uri) {
    throw new CalendlyError(`No Calendly URI configured for "${eventType.label}"`);
  }

  const pat = process.env.CALENDLY_PAT;
  if (!pat) {
    throw new CalendlyError('Missing CALENDLY_PAT');
  }

  const res = await fetch('https://api.calendly.com/scheduling_links', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${pat}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      max_event_count: 1,
      owner: eventType.uri,
      owner_type: 'EventType',
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new CalendlyError(`Calendly API error: ${res.status} ${body}`);
  }

  const data = await res.json();
  return data.resource.booking_url;
}

module.exports = { generateSingleUseLink, CalendlyError, EVENT_TYPES };
