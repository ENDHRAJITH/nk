# NKCOMMERCEBOOKS - Deployment Guide

## 📋 Deployment Options

### Option 1: Deploy on SAME SERVER (Easiest)
Both frontend and backend on same server (e.g., Heroku, Railway, Render)

### Option 2: Deploy on DIFFERENT SERVERS
Frontend on one server, Backend on another (e.g., Vercel + Railway)

---

## 🚀 OPTION 1: Same Server Deployment (Recommended for beginners)

### Using Render.com (Free tier available)

#### Step 1: Prepare Backend
```bash
# Your current server.js already serves static files from "public/" folder
# Just make sure your HTML files are in a "public" folder
mkdir -p public
# Move all HTML files to public folder
cp index.html admin.html verified.html public/
```

#### Step 2: Update package.json
```json
{
  "name": "nkcommercebooks",
  "version": "1.0.0",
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

#### Step 3: Update server.js for production
Change this line in server.js:
```javascript
const PORT = process.env.PORT || 3000;
```

And add at the end before listening:
```javascript
app.listen(PORT, () => {
  console.log(`🚀 Server running at port ${PORT}`);
});
```

#### Step 4: Deploy to Render.com
1. Go to https://render.com
2. Click "New +" → "Web Service"
3. Connect your GitHub repo (or upload manually)
4. Settings:
   - **Name**: nkcommercebooks
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Plan**: Free (with limitations)
5. Add Environment Variables (from your .env):
   - `PORT=3000`
   - `EMAIL_HOST=smtp.gmail.com`
   - `EMAIL_PORT=465`
   - `EMAIL_USER=your-email@gmail.com`
   - `EMAIL_PASS=your-16-char-app-password`
   - `SUPABASE_URL=your-url`
   - `SUPABASE_ANON_KEY=your-key`
   - `BASE_URL=https://your-deployed-app.onrender.com`
   - `ADMIN_PASSWORD=your-password`
   - `TOKEN_EXPIRY_HOURS=24`
6. Click "Deploy"
7. Done! Your app will be at `https://your-app.onrender.com`

---

## 🌐 OPTION 2: Separate Servers (Advanced)

### Backend Deployment (Render.com or Railway.app)
Same as Option 1, but at different URL like: `https://api-nk.onrender.com`

### Frontend Deployment (Vercel or Netlify)

#### Step 1: Create frontend folder
```bash
mkdir frontend
# Copy only HTML files
cp index.html admin.html verified.html frontend/
```

#### Step 2: Create frontend/.env.production
```
VITE_API_URL=https://api-nk.onrender.com
```

#### Step 3: Update HTML files
Change this in all HTML files:
```javascript
const API_BASE_URL = 'https://api-nk.onrender.com'; // Your backend URL
```

#### Step 4: Deploy frontend to Vercel
1. Go to https://vercel.com
2. Click "Add New..." → "Project"
3. Import your GitHub repo (or upload folder)
4. It auto-detects HTML → Deploy
5. Done! Your frontend is at `https://your-app.vercel.app`

#### Step 5: Enable CORS in Backend
Add this to server.js (after imports):
```javascript
const cors = require('cors');
const allowedOrigins = [
  'http://localhost:5500',
  'http://localhost:3000',
  'https://your-app.vercel.app',
  'https://api-nk.onrender.com'
];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
```

---

## 📊 Quick Comparison

| Aspect | Option 1 | Option 2 |
|--------|----------|----------|
| Setup | Easy | Medium |
| Cost | Free | Free (with limits) |
| Performance | Good | Better |
| Maintenance | Simple | More complex |
| Domain | One | Two needed |

---

## ✅ Pre-Deployment Checklist

- [ ] Gmail app password is 16 characters
- [ ] 2-Step Verification enabled on Gmail
- [ ] Supabase URL and Key are correct
- [ ] PDF file exists in `public/pdfs/` folder
- [ ] Test email sending works locally
- [ ] Update BASE_URL in .env
- [ ] Remove console.log statements (optional)

---

## 🧪 Testing Before Deploy

Run locally first:
```bash
node server.js
# Visit http://localhost:3000
# Test email sending
# Test PDF download
```

---

## 🆘 Troubleshooting

**Email not sending after deployment?**
- Check environment variables are set correctly
- Verify Gmail app password hasn't changed
- Check spam folder
- Review server logs

**API errors?**
- Check CORS configuration
- Verify backend URL in frontend code
- Check network tab in browser DevTools

**PDF not downloading?**
- Ensure PDF exists in correct folder
- Check file permissions
- Verify path in .env

---

## 📞 Support

For issues, check:
1. Server logs (terminal output)
2. Browser console (DevTools)
3. Network tab (API requests)
4. Gmail security settings
