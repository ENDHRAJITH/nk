# 🚀 NKCOMMERCEBOOKS - Quick Deploy

## Step-by-Step Deployment to Render.com (5 minutes)

### Step 1: Organize Your Files
```
your-project/
├── server.js
├── package.json
├── .env
├── supabase-schema.sql
└── public/
    ├── index.html
    ├── admin.html
    ├── verified.html
    └── pdfs/
        └── commerce-book.pdf  ← Your PDF file
```

If you don't have `public/` folder:
```bash
mkdir public
mv index.html admin.html verified.html public/
mkdir public/pdfs
# Copy your PDF to public/pdfs/
```

### Step 2: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/nkcommercebooks.git
git push -u origin main
```

### Step 3: Deploy to Render.com

1. **Sign up** at https://render.com (free account)

2. **Click "New +" → "Web Service"**

3. **Connect GitHub**
   - Click "Connect your GitHub account"
   - Select your repository

4. **Configure**
   ```
   Name: nkcommercebooks
   Root Directory: (leave empty)
   Runtime: Node
   Build Command: npm install
   Start Command: node server.js
   Plan: Free
   ```

5. **Add Environment Variables**
   Click "Add Environment Variable" and add:
   
   | Key | Value |
   |-----|-------|
   | `PORT` | `3000` |
   | `EMAIL_HOST` | `smtp.gmail.com` |
   | `EMAIL_PORT` | `465` |
   | `EMAIL_USER` | your-email@gmail.com |
   | `EMAIL_PASS` | your-16-char-app-password |
   | `SUPABASE_URL` | your-supabase-url |
   | `SUPABASE_ANON_KEY` | your-supabase-key |
   | `BASE_URL` | `https://your-app.onrender.com` |
   | `ADMIN_PASSWORD` | your-password |
   | `TOKEN_EXPIRY_HOURS` | `24` |

6. **Click "Deploy"** and wait 2-3 minutes

7. **Your app is live!** 🎉
   - Website: `https://your-app.onrender.com`
   - Admin: `https://your-app.onrender.com/admin`

---

## Troubleshooting Deployment

### Email not sending?
- ✅ 2-Step Verification enabled on Gmail
- ✅ App password is exactly 16 characters
- ✅ EMAIL_PASS variable is set correctly
- ✅ EMAIL_PORT is 465

### Page shows "404"?
- ✅ All HTML files in `public/` folder
- ✅ PDF in `public/pdfs/commerce-book.pdf`
- ✅ server.js has `app.use(express.static("public"))`

### API errors?
- ✅ Check Render.com deployment logs
- ✅ Verify environment variables
- ✅ Test locally first: `node server.js`

---

## After Deployment

1. **Test everything:**
   - Visit website ✅
   - Enter name & email ✅
   - Check verification email ✅
   - Download PDF ✅
   - Check admin dashboard ✅

2. **Monitor:**
   - Go to Render.com dashboard
   - Check logs regularly
   - Monitor email sends

3. **Update .env values:**
   - Never commit .env to git
   - Always use Render environment variables

---

## Custom Domain (Optional)

If you own a domain (e.g., nkcommercebooks.com):

1. Go to Render.com → Your App → Settings
2. Click "Add Custom Domain"
3. Enter your domain
4. Update your domain DNS settings (Render will show instructions)
5. Wait 24-48 hours for DNS to propagate

---

## Need Help?

- **Render docs**: https://render.com/docs
- **Check server logs** in Render dashboard
- **Test locally first** before deploying

Good luck! 🚀
