# Environment Configuration Guide

## Quick Setup

This guide explains all environment variables needed for the Voice Analysis Platform.

### Backend Configuration (.env)

Location: `backend/.env`

```dotenv
# Supabase Configuration
# Get these from your Supabase project settings
# https://app.supabase.com -> Project Settings -> API
SUPABASE_URL=https://tnalrkyynubyhvuqzkuj.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_aKpcEzG6QeVEqTJ1RfOzyA_6o3rJReo
SUPABASE_JWT_SECRET=754a5a45-f210-4edf-87d6-33ba4cbdfa44

# Server Port
PORT=5000

# AI Service URL
# The Python Flask server URL for audio processing
AI_SERVICE_URL=http://localhost:5001

# Node Environment
NODE_ENV=development
```

**Variables Explained:**
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` - Service role key for backend (keep secret!)
- `SUPABASE_JWT_SECRET` - JWT secret for token verification
- `PORT` - Backend server port (default: 5000)
- `AI_SERVICE_URL` - Python AI service URL
- `NODE_ENV` - Development or production mode

### AI Service Configuration (.env)

Location: `ai-service/.env`

```dotenv
# Groq API Configuration
# Get your API key from https://console.groq.com
GROQ_API_KEY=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

# Flask Environment
FLASK_ENV=development

# Server Port (optional, defaults to 5001)
FLASK_PORT=5001

# Audio Processing
# Maximum file size in MB
MAX_AUDIO_SIZE=50

# Transcription Model
# Use whisper-large-v3-turbo for Groq
TRANSCRIPTION_MODEL=whisper-large-v3-turbo

# LLM Model for Analysis
# Use mixtral-8x7b-32768 for Groq
LLM_MODEL=mixtral-8x7b-32768
```

**Variables Explained:**
- `GROQ_API_KEY` - API key from Groq console (for transcription and analysis)
- `FLASK_ENV` - Flask environment mode
- `FLASK_PORT` - AI service port (default: 5001)
- `MAX_AUDIO_SIZE` - Maximum audio file size in MB
- `TRANSCRIPTION_MODEL` - Model for speech-to-text
- `LLM_MODEL` - Model for AI analysis

### Frontend Configuration (.env.local or .env.development.local)

Location: `frontend/.env.local`

```dotenv
# Supabase Configuration
# Get these from your Supabase project settings
# https://app.supabase.com -> Project Settings -> API
VITE_SUPABASE_URL=https://tnalrkyynubyhvuqzkuj.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_HhkJ5WloFsWJt3lJjSBcLw_ECP4E1rT

# API Configuration
VITE_API_URL=http://localhost:5000

# App Configuration
VITE_APP_NAME=Voice Analysis Platform
VITE_ENV=development
```

**Variables Explained:**
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase anon key (safe for frontend)
- `VITE_API_URL` - Backend API URL
- `VITE_APP_NAME` - Application name
- `VITE_ENV` - Environment mode

---

## Verification Checklist

### ✅ Backend
- [ ] `backend/.env` exists with all Supabase credentials
- [ ] `PORT=5000` is set
- [ ] `AI_SERVICE_URL=http://localhost:5001` is set
- [ ] Run: `npm install` in `backend/` folder
- [ ] Run: `npm run dev` or `node server.js`
- [ ] Visit: http://localhost:5000/health (should return status)

### ✅ AI Service  
- [ ] `ai-service/.env` exists with GROQ_API_KEY
- [ ] Python 3.8+ installed
- [ ] Run: `pip install -r requirements.txt` in `ai-service/` folder
- [ ] Run: `python app.py`
- [ ] Visit: http://localhost:5001/health (should return status)

### ✅ Frontend
- [ ] `frontend/.env.local` exists with Supabase credentials
- [ ] Same Supabase URL and credentials as backend
- [ ] `VITE_API_URL=http://localhost:5000` points to backend
- [ ] Electron setup complete (see ELECTRON_SETUP.md)
- [ ] Run: `npm install` in `frontend/` folder
- [ ] Run: `npm run dev-electron` to test with Electron
- [ ] Or: `npm run dev` for web browser version

---

## Running All Services

### Terminal 1: AI Service
```bash
cd ai-service
python app.py
# Should output: Running on http://localhost:5001
```

### Terminal 2: Backend
```bash
cd backend
npm run dev
# Should output: Server running on port 5000
```

### Terminal 3: Frontend (Electron)
```bash
cd frontend
npm run dev-electron
# Should open Electron window with hot reload
```

### Terminal 3 Alternative: Frontend (Web)
```bash
cd frontend
npm run dev
# Should start on http://localhost:5173
# Backend proxy will forward /api calls to http://localhost:5000
```

---

## Common Integration Issues & Solutions

### Issue: Frontend API calls fail with 404

**Cause**: API service URL mismatch

**Solution**:
1. Check `VITE_API_URL` in `frontend/.env.local` matches backend URL
2. Verify backend is running on the correct port
3. Check browser DevTools Network tab for actual request URL

### Issue: AI Service transcription fails

**Cause**: Missing GROQ_API_KEY or invalid key

**Solution**:
1. Verify `GROQ_API_KEY` in `ai-service/.env` is valid
2. Test key at: https://console.groq.com
3. Check AI service logs for error messages

### Issue: Supabase connection errors

**Cause**: Invalid credentials or network issue

**Solution**:
1. Verify `SUPABASE_URL` and keys are correct from Supabase dashboard
2. Ensure database schema is created (run `database_schema.sql`)
3. Check Supabase project is active and not in trial

### Issue: CORS errors in browser console

**Cause**: Frontend and backend on different domains/ports

**Solution**:
1. Backend automatically enables CORS for all origins (dev mode)
2. Verify backend is running and accessible from frontend URL
3. Check that `vite.config.js` proxy is configured correctly for `/api`

---

## Files Checklist

Required `.env` files:

- [x] `backend/.env` - Backend environment variables
- [x] `ai-service/.env` - AI service environment variables  
- [x] `frontend/.env.local` - Frontend environment variables (Vite)

Optional but recommended:

- [ ] `backend/.env.example` - Template for backend config
- [ ] `ai-service/.env.example` - Template for AI service config
- [ ] `frontend/.env.example` - Template for frontend config

---

## Security Notes

⚠️ **Important**: 
- Never commit `.env` files to Git
- `.env` should be in `.gitignore`
- Use `.env.example` for templates
- Service role key (`SUPABASE_SERVICE_ROLE_KEY`) is SECRET - use only in backend
- Anon key (`VITE_SUPABASE_ANON_KEY`) is safe - can be in frontend
- GROQ_API_KEY should not be exposed to frontend

Current `.gitignore` will already protect `.env` files if configured properly.

---

## Production Deployment

For production, ensure:

1. Update all `.env` files with production credentials
2. Set `NODE_ENV=production` in backend
3. Set `VITE_ENV=production` in frontend
4. Use environment variable management service (AWS Secrets Manager, etc.)
5. Enable HTTPS for all services
6. Use proper domain names instead of localhost URLs
7. Implement rate limiting and authentication best practices

---

Generated: February 13, 2026
