# Voice Analysis Platform - Quick Reference Card

## 🚀 Start Everything (3 Commands)

```bash
# Terminal 1
cd ai-service && python app.py

# Terminal 2
cd backend && npm run dev

# Terminal 3
cd frontend && npm run dev-electron
```

**Done!** Your system is running. ✅

---

## 🔍 Verify Everything

```bash
node verify-services.js
```

Should show:
- ✓ Backend running (http://localhost:5000)
- ✓ AI Service running (http://localhost:5001)  
- ✓ All dependencies installed
- ✓ Environment files configured

---

## 📋 What You Have

| Component | Port | Technology | Role |
|-----------|------|-----------|------|
| Frontend | 5173 | React + Vite | UI, User interactions |
| Backend | 5000 | Node.js + Express | API, File upload, DB queries |
| AI Service | 5001 | Python + Flask | Audio processing, Analysis |
| Database | Cloud | Supabase | User data, Meeting records |
| Storage | Cloud | Supabase | Audio files |

---

## 🔄 Data Flow

```
User uploads audio
  ↓
Backend stores → Supabase Storage
  ↓
AI Service transcribes (Groq Whisper)
  ↓
AI Service analyzes (Groq LLM)
  ↓
Backend saves → Supabase Database
  ↓
Frontend displays → Dashboard
```

---

## 📊 Analysis Metrics

Each meeting gets analyzed for:
- ✅ Overall suitability score (0-100)
- ✅ Interest level (0-100)
- ✅ Confidence level (0-100)
- ✅ Trust score (0-100)
- ✅ Future meeting probability (0-100)
- ✅ Sentiment (positive/neutral/negative)
- ✅ Risk level (low/medium/high)
- ✅ Key insights (array)
- ✅ Red flags (array)
- ✅ Final recommendation (Proceed/Follow-up/Reject)

---

## 🔧 Common Issues

| Problem | Solution |
|---------|----------|
| Port already in use | Kill running process: `netstat -ano \| findstr :5000` |
| No audio file selected | Allow microphone permission or upload .wav/.mp3 |
| API 404 errors | Verify backend running on port 5000 |
| Default analysis values | Ensure GROQ_API_KEY in `ai-service/.env` |
| Cannot create account | Check Supabase credentials in `.env` files |

---

## 📱 App Features

**Authentication**
- Email/password signup
- Secure login with JWT
- Protected routes

**Upload & Recording**
- Browser microphone recording
- Audio file upload (MP3, WAV, M4A)
- Real-time upload progress

**Analysis**
- Instant transcription
- AI-powered analysis
- 10+ detailed metrics

**Dashboard**
- Key statistics cards
- Interactive charts (3 types)
- Recent meetings list
- One-click PDF download

**Management**
- View all meetings
- Delete meetings
- Download reports
- Filter & search

**Desktop**
- Native app (Electron)
- Menu bar integration
- System notifications
- Persistent data

---

## 📁 Key Files

**Frontend**
- `src/pages/Upload.jsx` - Upload/record page
- `src/pages/Dashboard.jsx` - Analysis results
- `src/pages/Management.jsx` - Meeting management
- `src/utils/apiClient.js` - API communication

**Backend**
- `server.js` - Main API server
- `POST /meetings/upload` - Upload & analyze
- `GET /meetings/dashboard` - Stats & charts
- `GET /meetings/:id/pdf` - PDF download

**AI Service**
- `app.py` - Main Flask app
- `POST /transcribe` - Speech-to-text
- `POST /analyze` - AI analysis
- `GET /health` - Status check

**Configuration**
- `backend/.env` - Backend config
- `ai-service/.env` - AI service config
- `frontend/.env.local` - Frontend config

---

## 🧪 Test Workflow

1. **Start services** (see top of this card)
2. **Open frontend** (auto-opens at http://localhost:5173)
3. **Sign up** (use any email)
4. **Record audio** (5+ seconds) or upload file
5. **Click analyze** and wait 5-30 seconds
6. **View dashboard** with automatic charts & metrics
7. **Download PDF** for reports
8. **Manage meetings** (view, delete, organize)

---

## 🔐 Security

- ✅ JWT authentication required
- ✅ Database row-level security (RLS)
- ✅ Cloud storage encryption
- ✅ Credentials in .env (not in code)
- ✅ Service key in backend only
- ✅ Anon key safe in frontend

---

## 📚 Documentation

| File | Purpose | Read Time |
|------|---------|-----------|
| `QUICK_START.md` | Setup guide | 2 min |
| `ENV_SETUP_GUIDE.md` | Configuration | 5 min |
| `AI_INTEGRATION_GUIDE.md` | Technical details | 10 min |
| `ELECTRON_SETUP.md` | Desktop app | 3 min |
| `AI_INTEGRATION_STATUS.md` | Verification | 5 min |
| `README_FINAL_STATUS.md` | Summary | 3 min |

---

## 💻 Command Reference

```bash
# Install dependencies
npm install              # Frontend & Backend
pip install -r requirements.txt  # AI Service

# Run services
npm run dev              # Frontend web (port 5173)
npm run dev-electron     # Frontend desktop (Electron)
node server.js           # Backend (port 5000)
python app.py            # AI Service (port 5001)

# Build
npm run build            # Frontend production build
npm run build-electron   # Electron installers
npm run dist             # Distribution packages

# Verify
node verify-services.js  # Health check all services

# Dev
npm run lint             # Check code quality
```

---

## 🎯 Success Checklist

- [ ] All 3 services running
- [ ] Health check passes
- [ ] Frontend loads without errors
- [ ] Can create account
- [ ] Can upload audio
- [ ] Analysis completes
- [ ] Dashboard shows metrics
- [ ] Can download PDF
- [ ] Can delete meetings

**All checked?** You're ready to go! ✅

---

## 🚢 Deploy to Production

1. Update all `.env` files with production URLs
2. Set `NODE_ENV=production`
3. Build frontend: `npm run build`
4. Deploy to cloud (Heroku, AWS, Azure, etc.)
5. Use HTTPS for all services
6. Set up domain names
7. Configure monitoring & logging

---

## 📞 Support Resources

- Full docs: See `docs/` folder
- Architecture: `docs/ARCHITECTURE.md`
- Database schema: `docs/database_schema.sql`
- API documentation: `docs/README.md`
- Setup guide: `docs/SETUP.md`

---

## ✨ You're All Set!

Everything is configured and ready to use.

**Next:** Follow QUICK_START.md and start analyzing meetings! 🎉

```
npm run dev-electron  ← Start here!
```

---

Generated: February 13, 2026  
Version: 1.0.0 Ready for Use
