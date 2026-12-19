require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const MESSAGES_FILE = path.join(__dirname, 'messages.jsonl');

const app = express();
const PORT = process.env.PORT || 3000;
const { MONGODB_URI, RESEND_API_KEY, CONTACT_EMAIL, SITE_URL } = process.env;

app.set('trust proxy', 1); // Render sits behind a proxy
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", 'data:'],
      upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null,
    },
  },
}));
app.use(express.json({ limit: '10kb' }));

const Message = mongoose.model('Message', new mongoose.Schema({
  name: { type: String, required: true, maxlength: 80 },
  email: { type: String, required: true, maxlength: 120 },
  message: { type: String, required: true, maxlength: 2000 },
}, { timestamps: true }));

if (MONGODB_URI) {
  mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
    .then(() => console.log('MongoDB connected'))
    .catch((e) => console.error('MongoDB error:', e.message));
}

async function sendEmail({ name, email, message }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Portfolio <onboarding@resend.dev>',
      to: [CONTACT_EMAIL],
      reply_to: email,
      subject: `New portfolio message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many messages. Please try again in 15 minutes.' },
});

app.post('/api/contact', limiter, async (req, res) => {
  const body = req.body || {};
  if (body.website) return res.json({ ok: true }); // honeypot: bots fill this
  const str = (v) => (typeof v === 'string' ? v.trim() : '');
  const name = str(body.name).replace(/[\r\n]+/g, ' ');
  const email = str(body.email);
  const message = str(body.message);

  if (!name || name.length > 80) return res.status(400).json({ error: 'Please enter your name (up to 80 characters).' });
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email.' });
  if (message.length < 10 || message.length > 2000) return res.status(400).json({ error: 'Message must be 10 to 2000 characters.' });

  const jobs = [];
  // With no database or email configured, save to a local file so the form still works.
  if (!MONGODB_URI && !(RESEND_API_KEY && CONTACT_EMAIL)) {
    jobs.push(fs.promises.appendFile(MESSAGES_FILE, JSON.stringify({ name, email, message, at: new Date().toISOString() }) + '\n'));
  }
  if (MONGODB_URI) jobs.push(Message.create({ name, email, message }));
  if (RESEND_API_KEY && CONTACT_EMAIL) jobs.push(sendEmail({ name, email, message }));

  const results = await Promise.allSettled(jobs);
  results.filter((r) => r.status === 'rejected').forEach((r) => console.error(r.reason.message));

  if (!results.some((r) => r.status === 'fulfilled')) {
    return res.status(503).json({ error: 'Could not send right now. Please reach me on LinkedIn.' });
  }
  res.json({ ok: true });
});

app.get('/api/health', (req, res) => res.json({
  ok: true,
  database: mongoose.connection.readyState === 1,
  email: Boolean(RESEND_API_KEY && CONTACT_EMAIL),
}));

// The public email address comes from the environment, not from the source code.
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const emailHtml = CONTACT_EMAIL ? `<p><a href="mailto:${esc(CONTACT_EMAIL)}">${esc(CONTACT_EMAIL)}</a></p>` : '';
const page = fs.readFileSync(path.join(__dirname, 'views/index.html'), 'utf8').replace('<!--EMAIL-->', () => emailHtml);
app.get('/', (req, res) => res.type('html').send(page));

const base = (req) => (SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
app.get('/robots.txt', (req, res) => res.type('text').send(`User-agent: *\nAllow: /\nSitemap: ${base(req)}/sitemap.xml\n`));
app.get('/sitemap.xml', (req, res) => res.type('application/xml').send(
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${base(req)}/</loc></url></urlset>`));

app.use(express.static(path.join(__dirname, 'public')));
app.use((req, res) => res.status(404).send('Page not found. <a href="/">Go home</a>'));

app.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));
