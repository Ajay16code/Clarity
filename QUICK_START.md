# Quick Start Guide - Voice Analysis Platform

## ⚡ Fastest Way to Get Running (5 minutes)

### 1. Clone/Open Project
```bash
cd "d:\Voice Analysis"
```

### 2. Setup Backend (Terminal 1)
```bash
cd backend
npm install
npm run dev
# Wait for: "Server running on port 5000"
```

### 3. Setup AI Service (Terminal 2)
```bash
cd ai-service

# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux  
python3 -m venv venv
source venv/bin/activate

# Install Python packages
pip install -r requirements.txt

# Start service
python app.py
# Wait for: "Running on http://localhost:5001"
```

### 4. Setup Frontend (Terminal 3)
```bash
cd frontend
npm install

# Option A: Desktop App (Recommended)
npm run dev-electron

# Option B: Web Browser
npm run dev
# Then open: http://localhost:5173
```

## ✅ Verify Everything Works

### In a new terminal, run:
```bash
node verify-services.js
```

Should show:
```
✓ Backend API Server is running
✓ AI Service (Python) is running
✓ Dependencies installed
```

## 🎯 Test Upload & Analysis

1. **Frontend**: Create an account
   - Go to Signup page
   - Use any email (e.g., test@example.com)
   - Set password

2. **Upload Meeting**: 
   - Go to "Upload or Record Meeting"
   - Record audio (5+ seconds) OR upload an audio file
   - Click "Upload & Analyze"

3. **Wait for Analysis** (5-30 seconds)

4. **View Dashboard**:
   - See charts and metrics
   - Download PDF report

## 🐛 Common Issues & Fixes

### "Connection Refused" or "Cannot reach server"
**Cause**: Services not running

**Fix**:
```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: AI Service  
cd ai-service && python app.py

# Terminal 3: Frontend
cd frontend && npm run dev-electron
```

### "No Audio File" error on Upload
**Cause**: Browser mic not working or file not selected

**Fix**:
- Allow microphone permission when prompted
- Or upload an audio file instead of recording
- File must be: MP3, WAV, M4A, WEBM

### "Analysis showing default values" (50, 60, 70, etc.)
**Cause**: GROQ_API_KEY not configured

**Fix**:
1. Get API key from: https://console.groq.com
2. Add to `ai-service/.env`:
   ```
   GROQ_API_KEY=your_key_here
   ```
3. Restart AI service: `python app.py`

### "Failed to connect to database"
**Cause**: Supabase credentials wrong

**Fix**:
1. Get from: https://app.supabase.com
2. Update both:
   - `backend/.env` - SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
   - `frontend/.env.local` - VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
3. Restart both services

### "Cannot POST /api/..."
**Cause**: Backend not running on port 5000

**Fix**:
1. Check `backend/.env` has `PORT=5000`
2. Kill any process using port 5000
3. Restart backend: `npm run dev`
4. Check it says "Server running on port 5000"

## 📡 API Integration Architecture

```
Frontend -> Backend (/api) -> AI Service (http://localhost:5001)
                           -> Supabase (Database & Storage)
                           -> Groq API (Transcription & Analysis)
```

**Frontend**: React app built with Vite
- Uses axios for API calls
- `/api` is proxied to backend in dev mode
- Electron desktop app option available

**Backend**: Node.js Express server
- Receives audio uploads via multipart/form-data  
- Uploads audio to Supabase Storage
- Calls AI Service for transcription & analysis
- Saves results to Supabase database

**AI Service**: Python Flask server  
- Transcribes audio using Groq Whisper API
- Analyzes transcripts using Groq LLM API
- Returns JSON with metrics

**Supabase**: Managed PostgreSQL database
- Stores user accounts and meetings
- Cloud storage for audio files
- Built-in authentication & RLS

## 🔄 Upload & Analysis Flow

```
1. User clicks "Record" or selects audio file
2. Frontend sends to Backend: POST /api/meetings/upload
3. Backend saves audio to Supabase Storage (gets URL)
4. Backend calls AI Service: POST /transcribe (audio URL)
5. AI Service transcribes: returns text
6. Backend calls AI Service: POST /analyze (transcript text)
7. AI Service analyzes with Groq: returns metrics JSON
8. Backend saves everything to Supabase database
9. Frontend fetches and displays in dashboard
```

## 📊 What You Should See

**Dashboard page** shows:
- 4 stat cards (Total Meetings, High Interest, Medium Risk, Low Suitability)
- 3 charts (Sentiment, Risk Level, Score Distribution)
- Recent meetings list

**Management page** shows:
- Table of all your meetings
- Delete option per meeting
- Download PDF button per meeting

**Upload page** shows:
- Recording controls (record/stop)
- File upload input
- Progress indicator
- Success/error messages

## 🎓 Project Structure

```
Voice Analysis/
├── frontend/              ← React + Electron desktop app
│   ├── src/
│   │   ├── pages/        ← Upload, Dashboard, Management, Auth
│   │   ├── components/   ← Reusable components
│   │   ├── utils/        ← API client, Supabase setup
│   │   └── styles/       ← CSS files
│   ├── electron/         ← Electron main process
│   ├── .env.local        ← Your Supabase & API config
│   └── package.json
│
├── backend/               ← Node.js API server
│   ├── server.js         ← Main Express app
│   ├── .env              ← Supabase & AI service config
│   └── package.json
│
├── ai-service/            ← Python AI service
│   ├── app.py            ← Flask app with endpoints
│   ├── requirements.txt   ← Python dependencies
│   ├── .env              ← GROQ API key
│   └── venv/             ← Virtual environment
│
└── docs/                  ← Full documentation
    ├── README.md
    ├── ARCHITECTURE.md
    └── database_schema.sql
```

## 🚀 Production Build

When ready to deploy:

```bash
# Frontend
cd frontend
npm run build-electron  # Creates installer
# Output: build/ folder with .exe, setup files, etc.

# Or for web
npm run build
# Output: dist/ folder

# Backend & AI Service
# Add to Docker or deploy to cloud
```

## 📞 Support

See these files for detailed help:
- [ENV_SETUP_GUIDE.md](ENV_SETUP_GUIDE.md) - Environment configuration
- [AI_INTEGRATION_GUIDE.md](AI_INTEGRATION_GUIDE.md) - AI service integration details
- [docs/README.md](docs/README.md) - Full documentation
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) - System architecture

## ✨ Features You Can Use

✅ User authentication (email/password)
✅ Voice recording (browser microphone)
✅ Audio file upload (MP3, WAV, M4A)
✅ AI speech-to-text (Groq Whisper)
✅ Meeting analysis (Groq LLM)
✅ 10+ metrics per meeting
✅ Interactive dashboard with charts
✅ PDF report generation
✅ Desktop app (Electron)
✅ Responsive design

---

**Ready?** Start the 3 services above and begin analyzing meetings! 🎉

Generated: February 13, 2026
