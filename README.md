# Kurmadasu Sai Nikhil: Portfolio (Future Interns, Full Stack Task 1)

**Live site:** https://sai-nikhil-portfolio-02vb.onrender.com

A responsive portfolio with a 3D homepage, dark/light mode, downloadable resume and a contact form.

**Stack:** HTML, CSS, JavaScript, Three.js, Node.js, Express, MongoDB, Resend (email).

## Run locally
1. Install Node.js 20 or newer.
2. `npm install`
3. Copy `.env.example` to `.env` and fill in the values.
4. `npm start`, then open http://localhost:3000

The site runs without keys. Without them, contact messages are saved to `messages.jsonl` on your computer (this file is lost on Render redeploys, so add the keys below for the live site).

## Get the keys (free tiers)
- **MongoDB Atlas:** create a free cluster and database user, allow access from `0.0.0.0/0` under Network Access, then copy the connection string into `MONGODB_URI`.
- **Resend:** sign up with the same address as `CONTACT_EMAIL`, create an API key and set `RESEND_API_KEY`. The test sender only delivers to your own address.

## Deploy on Render
1. Push this folder to a public GitHub repo named `FUTURE_FS_01`.
2. In Render, create a Web Service from that repo.
3. Build command: `npm install`. Start command: `npm start`.
4. Add the environment variables, plus `NODE_ENV=production` and `SITE_URL` (your Render address).
5. Open `/api/health`: `database` and `email` should both be `true`.

## Add your email to the resume PDF
`pip install reportlab`, set `CONTACT_EMAIL` in your terminal, then run `python scripts/make_resume.py` from the project folder.

## API
`POST /api/contact` with JSON `{ name, email, message }`. Limited to 5 requests per 15 minutes.
