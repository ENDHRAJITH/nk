# 📚 NKCOMMERCEBOOKS – Setup Guide

## Project Structure
```
nkcommercebooks/
├── server.js              # Express backend
├── package.json
├── .env.example           # Copy this to .env
├── supabase-schema.sql    # Run this in Supabase
├── pdfs/
│   └── commerce-book.pdf  # ← PUT YOUR PDF HERE
└── public/
    ├── index.html         # Email entry page
    ├── verified.html      # PDF download page
    └── admin.html         # Admin dashboard
```

---

## Step 1 – Supabase Setup

1. Go to https://supabase.com → Create new project
2. Go to **SQL Editor** → Paste content of `supabase-schema.sql` → Run
3. Go to **Project Settings → API** → Copy:
   - `Project URL` → `SUPABASE_URL`
   - `anon public` key → `SUPABASE_ANON_KEY`

---

## Step 2 – Gmail App Password

1. Go to Google Account → Security → 2-Step Verification (enable it)
2. Then go to: https://myaccount.google.com/apppasswords
3. Create app password → Copy the 16-char password
4. Use that in `EMAIL_PASS` (NOT your real Gmail password)

---

## Step 3 – Environment Variables

```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=3000
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=yourgmail@gmail.com
EMAIL_PASS=your_16char_app_password
EMAIL_FROM=NKCOMMERCEBOOKS <yourgmail@gmail.com>
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_ANON_KEY=your_anon_key
BASE_URL=http://localhost:3000
ADMIN_PASSWORD=nkadmin2024
TOKEN_EXPIRY_HOURS=24
```

---

## Step 4 – Add Your PDF

Place your PDF file at:
```
pdfs/commerce-book.pdf
```

In `server.js` line ~140, the path is:
```js
const pdfPath = path.join(__dirname, "pdfs", "commerce-book.pdf");
```
Change `"commerce-book.pdf"` to your actual filename if different.

---

## Step 5 – Install & Run

```bash
npm install
npm start
```

Visit:
- 🏠 Main page: http://localhost:3000
- 📊 Admin: http://localhost:3000/admin

---

## User Flow

```
User visits / 
→ Enters name + email
→ POST /api/send-verification
→ Nodemailer sends email with link
→ User clicks link in email
→ GET /api/verify?token=xxx
→ Token validated in Supabase
→ Redirect to /verified.html?token=xxx
→ User clicks Download
→ POST /api/track-download (logs to Supabase)
→ GET /api/download-pdf?token=xxx (serves PDF)
```

## Admin Dashboard

Visit `/admin` → Enter admin password (from `.env` ADMIN_PASSWORD)

Shows:
- Total registrations
- Verified users count
- Total downloads
- Conversion rate
- All users table (with search)
- Download log table (with search)
- Auto-refreshes every 30 seconds

---

## Production Deployment

For Railway / Render / VPS:
1. Set all env vars in the platform dashboard
2. Set `BASE_URL` to your actual domain (e.g. `https://nkcommercebooks.com`)
3. Upload your PDF to `pdfs/` folder
4. `npm start`

---

## Notes
- Token expires in 24 hours (configurable via `TOKEN_EXPIRY_HOURS`)
- Admin password stored in `.env` — change `nkadmin2024` to something strong
- PDF is served server-side — users cannot guess the URL without a valid token
