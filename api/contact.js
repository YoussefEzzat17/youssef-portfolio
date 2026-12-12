// Vercel Function: receives the portfolio contact form and sends it to my inbox with Resend.
// The API key lives only in the project's environment variables, never in the browser.
//
// Environment variables (Vercel > Settings > Environment Variables):
//   RESEND_API_KEY  required
//   CONTACT_TO      where messages go            (default: ezzatyoussef79@gmail.com)
//   CONTACT_FROM    the sender shown in the inbox (default: Portfolio <onboarding@resend.dev>)

const TO = process.env.CONTACT_TO || 'ezzatyoussef79@gmail.com';
const FROM = process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>';
const ALLOWED_ORIGINS = ['https://youssef-ezzat.vercel.app'];

// Best-effort limit per server instance: 5 messages per 10 minutes per IP.
const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;

function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) for (const [key, list] of hits) if (!list.some((t) => now - t < WINDOW_MS)) hits.delete(key);
  return recent.length > MAX_HITS;
}

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const clean = (value, max) => (typeof value === 'string' ? value.replace(/\r/g, '').trim().slice(0, max) : '');

function originAllowed(origin) {
  if (!origin) return true; // non-browser callers carry no Origin; the other checks still apply
  try {
    const { hostname, protocol } = new URL(origin);
    return ALLOWED_ORIGINS.includes(origin) || (protocol === 'http:' && (hostname === 'localhost' || hostname === '127.0.0.1'));
  } catch {
    return false;
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!originAllowed(req.headers.origin)) return res.status(403).json({ error: 'Forbidden' });

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {};

  // Honeypot: real visitors never see this field, bots fill it. Answer "ok" so they move on.
  if (clean(body.website, 200)) return res.status(200).json({ ok: true });

  const name = clean(body.name, 100);
  const email = clean(body.email, 200);
  const subject = clean(body.subject, 150);
  const message = clean(body.message, 5000);
  const emailOk = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(email);
  if (name.length < 3 || !emailOk || !subject || message.length < 10) {
    return res.status(400).json({ error: 'Please check the form and try again.' });
  }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ error: 'Too many messages. Please try again later.' });

  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(500).json({ error: 'The contact service is not set up yet.' });

  try {
    const reply = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: email,
        subject: `Portfolio: ${subject.replace(/[\r\n]+/g, ' ')}`,
        text: `From: ${name} <${email}>\n\n${message}`,
        html: `<p><strong>${escapeHtml(name)}</strong> &lt;${escapeHtml(email)}&gt;</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
      }),
    });
    if (!reply.ok) return res.status(502).json({ error: 'The message could not be sent. Please try again.' });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: 'The message could not be sent. Please try again.' });
  }
};

function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}
