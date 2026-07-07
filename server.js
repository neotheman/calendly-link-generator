require('dotenv').config();
const express = require('express');
const path = require('path');
const { EVENT_TYPES, generateSingleUseLink, CalendlyError } = require('./lib/calendly');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const { API_KEY, PORT = 3000 } = process.env;

// Swap this out for real hub auth later (e.g. check hub session/role).
function requireAdmin(req, res, next) {
  const auth = req.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!API_KEY || token !== API_KEY) {
    return res.status(401).json({ error: 'Invalid or missing API key' });
  }
  next();
}

app.get('/api/event-types', requireAdmin, (req, res) => {
  res.json(EVENT_TYPES.map(({ key, label }) => ({ key, label })));
});

app.post('/api/generate-link', requireAdmin, async (req, res) => {
  try {
    const url = await generateSingleUseLink(req.body.key);
    res.json({ url });
  } catch (err) {
    if (err instanceof CalendlyError) {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Calendly link generator running at http://localhost:${PORT}`);
});
