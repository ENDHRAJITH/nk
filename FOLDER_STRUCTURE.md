# 📁 Project Structure for Deployment

## Recommended Folder Structure

```
nkcommercebooks/
│
├── server.js                    ← Main backend file
├── package.json                 ← Dependencies
├── .env                         ← Secrets (DON'T commit to git)
├── .gitignore                   ← Ignore .env, node_modules
├── supabase-schema.sql          ← Database setup
├── README.md                    ← Project info
├── DEPLOYMENT.md                ← Detailed deployment guide
├── QUICK_DEPLOY.md              ← Quick setup guide
│
├── public/                      ← Frontend files (served by Express)
│   ├── index.html               ← Main page (email entry)
│   ├── admin.html               ← Admin dashboard
│   ├── verified.html            ← Verification success page
│   │
│   ├── pdfs/                    ← PDF files
│   │   └── commerce-book.pdf    ← Your study material
│   │
│   └── css/                     ← Optional: CSS files (if any)
│
└── node_modules/                ← Installed packages (auto-created)
```

## Step 1: Create Public Folder

```bash
# Create public directory
mkdir -p public/pdfs

# Move HTML files
mv index.html public/
mv admin.html public/
mv verified.html public/

# Copy PDF to pdfs folder
cp your-book.pdf public/pdfs/commerce-book.pdf
```

## Step 2: Update server.js

Verify this line exists:
```javascript
app.use(express.static("public"));
```

This tells Express to serve all files from `public/` folder.

## Step 3: Update .env

```env
# If you move files, this path might change:
# (Usually stays same for frontend)

# Check this matches your PDF location
# commerce-book.pdf should be in public/pdfs/
```

## Step 4: Create .gitignore

Create `.gitignore` file (prevents uploading secrets):

```
node_modules/
.env
.DS_Store
*.pdf
```

## Step 5: Update package.json

Make sure it has:
```json
{
  "name": "nkcommercebooks",
  "version": "1.0.0",
  "description": "Email verification and PDF download system",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "engines": {
    "node": "18.x"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.106.1",
    "cors": "^2.8.6",
    "dotenv": "^17.4.2",
    "express": "^5.2.1",
    "nodemailer": "^8.0.8",
    "uuid": "^14.0.0"
  }
}
```

## File Locations Reference

| File | Location | Purpose |
|------|----------|---------|
| index.html | `public/` | Email entry page |
| admin.html | `public/` | Admin dashboard |
| verified.html | `public/` | Success page |
| PDF | `public/pdfs/commerce-book.pdf` | Study material |
| Secrets | `.env` | Environment variables |
| Backend | `server.js` | Express server |

## What Gets Deployed?

When you deploy to Render/Heroku, these files go up:
- ✅ server.js
- ✅ package.json
- ✅ public/ folder (all HTML files)
- ✅ public/pdfs/ folder (PDF files)
- ❌ .env (DON'T commit this!)
- ❌ node_modules/ (reinstalled on server)

## Development vs Production URLs

### Local (Development)
```
Frontend: http://localhost:5500
Backend: http://localhost:3000
API: http://localhost:3000/api/...
```

### Production (Deployed)
```
Frontend: https://nkcommercebooks.onrender.com
Backend: https://nkcommercebooks.onrender.com
API: https://nkcommercebooks.onrender.com/api/...
```

The HTML files automatically detect and use correct URLs!

## Ready to Deploy?

1. ✅ Files organized in `public/` folder
2. ✅ PDF in `public/pdfs/`
3. ✅ `.env` file created with secrets
4. ✅ `.gitignore` created
5. ✅ Push to GitHub
6. ✅ Follow QUICK_DEPLOY.md steps

Good luck! 🚀
