# ⚡ GridWatch - Quick Deploy (5 Minutes)

## Prerequisites
```bash
npm install -g @railway/cli vercel
```

## Step 1: Deploy Backend (2 minutes)

```bash
cd grid-guardian-ai/backend

# Login to Railway
railway login

# Initialize and deploy
railway init
railway up

# Get your backend URL
railway domain
# Copy this URL! (e.g., https://gridwatch-api.railway.app)
```

## Step 2: Update Frontend API URL (1 minute)

Edit `frontend/src/App.jsx` line 48:

```javascript
// BEFORE:
const res = await axios.post('http://localhost:8000/predict', {

// AFTER (use your Railway URL):
const res = await axios.post('https://gridwatch-api.railway.app/predict', {
```

## Step 3: Deploy Frontend (2 minutes)

```bash
cd ../frontend

# Deploy to Vercel
vercel --prod

# Copy the URL Vercel gives you
# (e.g., https://gridwatch.vercel.app)
```

## Step 4: Test! ✅

1. Open your Vercel URL
2. Click "Replay Demo"
3. Listen for: **"Danger! Warning! Grid Collapse Imminent!"** 🔊

---

## 🎉 Done!

Your app is live at:
- **Frontend:** https://your-app.vercel.app
- **Backend:** https://your-app.railway.app

Share your demo link and win that hackathon! 🏆

---

## Troubleshooting

### Backend not responding?
```bash
railway logs
```

### Frontend can't connect?
- Check API URL in `App.jsx`
- Verify CORS in `backend/api.py`

### Voice alarm not working?
- Must use HTTPS (both Railway and Vercel provide this)
- Test in Chrome browser
- Check browser permissions

---

## Alternative: One-Command Deploy

Create `deploy.sh`:
```bash
#!/bin/bash
cd backend && railway up && cd ../frontend && vercel --prod
```

Then run:
```bash
chmod +x deploy.sh
./deploy.sh
```

---

**Need help?** Check `DEPLOYMENT_GUIDE.md` for detailed instructions.
