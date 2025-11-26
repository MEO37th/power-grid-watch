# 🚀 GridWatch - Deployment Guide

## Quick Deployment Options

### Option 1: Railway (Backend) + Vercel (Frontend) - RECOMMENDED

#### Backend on Railway

1. **Install Railway CLI**
```bash
npm install -g @railway/cli
```

2. **Login to Railway**
```bash
railway login
```

3. **Deploy Backend**
```bash
cd grid-guardian-ai/backend
railway init
railway up
```

4. **Get Backend URL**
```bash
railway domain
# Copy the URL (e.g., https://your-app.railway.app)
```

#### Frontend on Vercel

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Update API URL in Frontend**
Edit `frontend/src/App.jsx` line 48:
```javascript
// Change from:
const res = await axios.post('http://localhost:8000/predict', {

// To:
const res = await axios.post('https://your-backend.railway.app/predict', {
```

3. **Deploy Frontend**
```bash
cd grid-guardian-ai/frontend
vercel --prod
```

4. **Get Frontend URL**
```
# Vercel will output: https://your-app.vercel.app
```

---

## Option 2: Both on Vercel

### Backend on Vercel

```bash
cd grid-guardian-ai/backend
vercel --prod
```

### Frontend on Vercel

```bash
cd grid-guardian-ai/frontend
vercel --prod
```

---

## Option 3: Both on Railway

### Deploy Backend

```bash
cd grid-guardian-ai/backend
railway init
railway up
```

### Deploy Frontend

```bash
cd grid-guardian-ai/frontend
railway init
railway up
```

---

## Environment Variables

### Backend (Railway/Vercel)

No environment variables required for basic deployment.

Optional:
- `MODELS_DIR`: Path to models directory (default: `../models`)
- `CORS_ORIGINS`: Allowed origins (default: `["*"]`)

### Frontend (Vercel)

Create `.env.production`:
```bash
VITE_API_URL=https://your-backend.railway.app
```

Then update `frontend/src/App.jsx`:
```javascript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const res = await axios.post(`${API_URL}/predict`, {
```

---

## Pre-Deployment Checklist

### Backend
- [ ] `requirements.txt` is up to date
- [ ] `Procfile` exists
- [ ] `railway.json` or `vercel.json` exists
- [ ] CORS allows frontend domain
- [ ] Test locally: `uvicorn api:app --reload`

### Frontend
- [ ] API URL updated to production backend
- [ ] Build works: `npm run build`
- [ ] `vercel.json` exists
- [ ] No console errors in production build

---

## Testing Deployed App

### Test Backend
```bash
# Health check
curl https://your-backend.railway.app/health

# Prediction
curl -X POST https://your-backend.railway.app/predict \
  -H "Content-Type: application/json" \
  -d '{"mode":"24","features":[0.5,0.5,0.5,0.5,0.5]}'
```

### Test Frontend
1. Open `https://your-app.vercel.app`
2. Click "Predict Stability"
3. Click "Replay Demo"
4. Verify voice alarm works

---

## Deployment Files Created

### Backend
- `Procfile` - Railway/Heroku start command
- `railway.json` - Railway configuration
- `vercel.json` - Vercel configuration
- `runtime.txt` - Python version

### Frontend
- `vercel.json` - Vercel configuration

---

## Common Issues & Solutions

### Issue: CORS Error
**Solution:** Update `backend/api.py`:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-app.vercel.app"],  # Add your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Issue: Voice Alarm Not Working
**Solution:** 
- Ensure HTTPS (required for Web Speech API)
- Check browser permissions
- Test in Chrome (best support)

### Issue: Build Fails
**Solution:**
```bash
# Backend
pip install -r requirements.txt
python -c "from api import app; print('OK')"

# Frontend
npm install
npm run build
```

### Issue: 404 on API Calls
**Solution:**
- Verify backend URL in frontend code
- Check CORS configuration
- Test backend health endpoint

---

## Quick Deploy Commands

### Railway (Backend)
```bash
cd backend
railway login
railway init
railway up
railway domain  # Get URL
```

### Vercel (Frontend)
```bash
cd frontend
# Update API URL in src/App.jsx first!
vercel --prod
```

---

## Production Optimizations

### Backend
1. **Add Gunicorn** (optional, for better performance):
```bash
pip install gunicorn
```

Update `Procfile`:
```
web: gunicorn -w 4 -k uvicorn.workers.UvicornWorker api:app --bind 0.0.0.0:$PORT
```

2. **Enable Caching**:
```python
from fastapi_cache import FastAPICache
from fastapi_cache.backends.inmemory import InMemoryBackend

@app.on_event("startup")
async def startup():
    FastAPICache.init(InMemoryBackend())
```

### Frontend
1. **Optimize Build**:
```json
// vite.config.js
export default defineConfig({
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true
      }
    }
  }
})
```

2. **Add Analytics** (optional):
```html
<!-- Add to index.html -->
<script async src="https://www.googletagmanager.com/gtag/js?id=YOUR-ID"></script>
```

---

## Monitoring

### Railway
- View logs: `railway logs`
- View metrics: Railway dashboard

### Vercel
- View logs: Vercel dashboard
- View analytics: Vercel Analytics

---

## Custom Domain (Optional)

### Railway
1. Go to Railway dashboard
2. Click on your project
3. Settings → Domains
4. Add custom domain

### Vercel
1. Go to Vercel dashboard
2. Click on your project
3. Settings → Domains
4. Add custom domain

---

## Rollback

### Railway
```bash
railway rollback
```

### Vercel
```bash
vercel rollback
```

---

## Cost Estimates

### Railway
- **Free Tier**: $5 credit/month
- **Pro**: $20/month
- Estimated: ~$5-10/month for this app

### Vercel
- **Hobby**: Free
- **Pro**: $20/month
- Estimated: Free tier sufficient

---

## Support

### Railway
- Docs: https://docs.railway.app
- Discord: https://discord.gg/railway

### Vercel
- Docs: https://vercel.com/docs
- Support: https://vercel.com/support

---

## 🎉 You're Ready to Deploy!

**Recommended Flow:**
1. Deploy backend to Railway
2. Get backend URL
3. Update frontend API URL
4. Deploy frontend to Vercel
5. Test everything
6. Share your demo link!

**Demo URL Format:**
- Frontend: `https://gridwatch.vercel.app`
- Backend: `https://gridwatch-api.railway.app`

Good luck! 🚀
