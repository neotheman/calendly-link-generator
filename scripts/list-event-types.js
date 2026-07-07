// Prints your Calendly event types and their URIs, so you can fill config.js.
require('dotenv').config();

async function main() {
  const pat = process.env.CALENDLY_PAT;
  if (!pat) {
    console.error('Missing CALENDLY_PAT in .env');
    process.exit(1);
  }

  const meRes = await fetch('https://api.calendly.com/users/me', {
    headers: { Authorization: `Bearer ${pat}` },
  });
  if (!meRes.ok) {
    console.error('Failed to authenticate with Calendly:', meRes.status, await meRes.text());
    process.exit(1);
  }
  const me = await meRes.json();
  const userUri = me.resource.uri;

  const res = await fetch(
    `https://api.calendly.com/event_types?user=${encodeURIComponent(userUri)}&active=true&count=100`,
    { headers: { Authorization: `Bearer ${pat}` } }
  );
  if (!res.ok) {
    console.error('Failed to list event types:', res.status, await res.text());
    process.exit(1);
  }
  const data = await res.json();

  console.log('\nYour active Calendly event types:\n');
  for (const et of data.collection) {
    console.log(`- ${et.name}\n    uri: ${et.uri}\n`);
  }
  console.log('Copy the matching uri values into config.js');
}

main();
