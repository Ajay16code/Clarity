# AI Service Integration & Setup Guide

## 📋 System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (React + Electron)                  │
│                    Port: 5173 (dev) / 3000 (web)               │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ Components:                                               │  │
│  │ - Upload.jsx: Record/upload audio                        │  │
│  │ - Dashboard.jsx: View analysis results                   │  │
│  │ - Management.jsx: Manage meetings                        │  │
│  └───────────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTP Requests
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                  BACKEND (Node.js + Express)                    │
│                       Port: 5000                                │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ API Endpoints:                                            │  │
│  │ - POST /meetings/upload   (receives audio)               │  │
│  │ - GET  /meetings/list     (list all meetings)            │  │
│  │ - GET  /meetings/dashboard(dashboard stats)              │  │
│  │ - GET  /meetings/:id      (single meeting)               │  │
│  │ - GET  /meetings/:id/pdf  (generate PDF)                 │  │
│  └───────────────────────────────────────────────────────────┘  │
└────┬──────────────────────────────┬──────────────────────────┬──┘
     │                              │                          │
     │ Upload Audio                 │ Save Results             │ Fetch Data
     ↓                              ↓                          ↓
┌─────────────────────┐  ┌─────────────────────┐  ┌──────────────────────┐
│  Supabase Storage   │  │ Supabase Database   │  │ Supabase Database    │
│  (Audio Files)      │  │ (Meeting Records)   │  │ (User Data)          │
└─────────────────────┘  └─────────────────────┘  └──────────────────────┘
     ↑                              ↑
     │ Get Public URL               │ ← ← ← ← ← ↓
     │                              └──────────────┘
     └──────────────┐
                    │ Call AI Service
                    ↓
┌─────────────────────────────────────────────────────────────────┐
│                  AI SERVICE (Python + Flask)                    │
│                       Port: 5001                                │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ Endpoints:                                                │  │
│  │ - POST /transcribe  (audio URL → transcript text)         │  │
│  │ - POST /analyze     (transcript → analysis JSON)          │  │
│  │ - GET  /health      (service status)                      │  │
│  └───────────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ External APIs:                                            │  │
│  │ - Groq API: whisper-large-v3-turbo (transcription)       │  │
│  │ - Groq API: mixtral-8x7b-32768 (analysis)                │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## 🔄 Complete Upload & Analysis Flow

```
1. User Records/Uploads Audio
   └─> Audio blob/file selected
   
2. Frontend Sends to Backend
   └─> POST /meetings/upload
   └─> Headers: Authorization: Bearer <token>
   └─> Body: FormData with audio + title
   
3. Backend Receives & Stores
   └─> Validates JWT token
   └─> Saves audio to Supabase Storage
   └─> Gets public URL from storage
   └─> Stores audio URL in database
   
4. Backend Calls AI Service (Transcribe)
   └─> POST http://localhost:5001/transcribe
   └─> Sends: { audio_url: "https://..." }
   └─> Receives: { transcript: "meeting text..." }
   
5. Backend Calls AI Service (Analyze)
   └─> POST http://localhost:5001/analyze
   └─> Sends: { transcript: "meeting text..." }
   └─> Receives: {
       overall_score: 85,
       interest_level: 90,
       confidence_level: 88,
       trust_score: 85,
       future_meeting_probability: 85,
       sentiment: "positive",
       risk_level: "low",
       key_insights: [...],
       red_flags: [...],
       final_recommendation: "Proceed"
     }
   
6. Backend Saves Analysis to Database
   └─> Stores all metrics in meetings table
   └─> Associates with user via JWT
   
7. Backend Returns Results
   └─> JSON response with full meeting data
   
8. Frontend Displays Dashboard
   └─> Shows stats cards
   └─> Displays charts
   └─> Lists recent meetings
```

## ⚙️ Configuration Checklist

### Backend Setup
- [ ] `backend/.env` contains:
  - `SUPABASE_URL` - Your Supabase project URL
  - `SUPABASE_SERVICE_ROLE_KEY` - Service role key from Supabase
  - `SUPABASE_JWT_SECRET` - JWT secret from Supabase
  - `AI_SERVICE_URL=http://localhost:5001` - AI service URL
  - `PORT=5000` - Backend port

- [ ] Run dependencies: `npm install`

- [ ] Start backend: `npm run dev` or `node server.js`

- [ ] Verify working: `curl http://localhost:5000/health`

### AI Service Setup
- [ ] `ai-service/.env` contains:
  - `GROQ_API_KEY` - Your API key from https://console.groq.com
  - `FLASK_ENV=development` - Flask mode
  - `FLASK_PORT=5001` - AI service port

- [ ] Install dependencies: `pip install -r requirements.txt`

- [ ] Start: `python app.py`

- [ ] Verify working: `curl http://localhost:5001/health`

### Frontend Setup
- [ ] `frontend/.env.local` contains:
  - `VITE_SUPABASE_URL` - Same as backend
  - `VITE_SUPABASE_ANON_KEY` - Supabase anon key (safe for frontend)
  - `VITE_API_URL=http://localhost:5000` - Backend URL

- [ ] Install dependencies: `npm install`

- [ ] Start web: `npm run dev` (opens on http://localhost:5173)

- [ ] Or start Electron: `npm run dev-electron` (Electron desktop app)

## 🧪 Testing the Integration

### 1. Quick Health Check
Run in root directory:
```bash
node verify-services.js
```

This checks:
- All `.env` files exist
- Dependencies are installed
- All services are running
- Proper configuration is in place

### 2. Manual Service Testing

**Test Backend:**
```bash
curl http://localhost:5000/health
# Expected response: {"status":"Backend is running"}
```

**Test AI Service:**
```bash
curl http://localhost:5001/health
# Expected response: {"status":"AI service is running"}
```

### 3. Test API Endpoints

**Test Backend → AI Service Communication:**

Create a temporary file `test-api.js` and run it:
```javascript
const axios = require('axios');

async function test() {
  try {
    // 1. Test transcribe endpoint
    console.log('Testing /transcribe...');
    const transcribeRes = await axios.post('http://localhost:5001/transcribe', {
      audio_url: 'https://example.com/audio.wav' // dummy URL for testing
    });
    console.log('Transcribe response:', transcribeRes.data);
    
    // 2. Test analyze endpoint
    console.log('\nTesting /analyze...');
    const analyzeRes = await axios.post('http://localhost:5001/analyze', {
      transcript: 'This is a test meeting transcript'
    });
    console.log('Analyze response:', analyzeRes.data);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

test();
```

### 4. End-to-End Frontend Test

1. Start all services (follow Running Services section below)
2. Open http://localhost:5173 in browser OR run `npm run dev-electron`
3. Sign up with test email
4. Go to Upload page
5. Record a 5-second audio clip or upload an audio file
6. Click "Upload & Analyze"
7. Wait 5-30 seconds for processing
8. Should see analysis results in dashboard
9. Verify metrics display correctly

## 🚀 Running All Services

### Setup (First Time Only)

**Backend:**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your Supabase credentials
```

**AI Service:**
```bash
cd ai-service
python -m venv venv
venv\Scripts\activate  # Windows
# or: source venv/bin/activate  # macOS/Linux
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your GROQ_API_KEY
```

**Frontend:**
```bash
cd frontend
npm install
cp .env.example .env.local
# Edit .env.local with Supabase credentials and API URL
```

### Running Services (Development)

Open 3 terminals in the project root directory:

**Terminal 1 - AI Service:**
```bash
cd ai-service
source venv/bin/activate  # or venv\Scripts\activate on Windows
python app.py
```
Output should show: `Running on http://localhost:5001`

**Terminal 2 - Backend:**
```bash
cd backend
npm run dev
```
Output should show: `Server running on port 5000`

**Terminal 3 - Frontend (Electron):**
```bash
cd frontend
npm run dev-electron
```
This will:
- Start Vite dev server on http://localhost:5173
- Launch Electron desktop app
- Hot reload on code changes

Or **Terminal 3 - Frontend (Web):**
```bash
cd frontend
npm run dev
```
Then open http://localhost:5173 in browser

## 🐛 Troubleshooting

### Frontend can't connect to backend

**Symptom:** API calls fail with 404 or connection error

**Debug:**
1. Check backend is running: `curl http://localhost:5000/health`
2. Check `VITE_API_URL` in `frontend/.env.local`
3. Check browser DevTools Network tab for actual URL
4. Verify CORS is enabled in backend

**Solution:**
1. Make sure backend is running
2. Verify `VITE_API_URL=http://localhost:5000`
3. Check backend CORS middleware is enabled

### AI Service transcription fails

**Symptom:** Error "Failed to transcribe audio" in logs

**Debug:**
1. Check `GROQ_API_KEY` in `ai-service/.env`
2. Test Groq API key at https://console.groq.com
3. Check AI service logs for error details

**Solution:**
1. Verify GROQ_API_KEY is valid and not expired
2. Create new API key if needed
3. Check network connectivity to Groq servers

### Analysis returns default values

**Symptom:** Analysis metrics are default (65, 70, 75, etc.)

**Debug:**
1. Check if GROQ_API_KEY is set
2. Look at AI service logs for JSON parsing errors
3. Verify transcript was received

**Solution:**
1. In `ai-service/app.py`, the code has fallback defaults when Groq fails
2. Set `GROQ_API_KEY` to enable real analysis
3. Check AI service logs for detailed errors

### Supabase connection fails

**Symptom:** "Failed to connect to database" errors

**Debug:**
1. Check `SUPABASE_URL` is correct
2. Check `SUPABASE_SERVICE_ROLE_KEY` is correct
3. Verify Supabase project is active

**Solution:**
1. Get fresh credentials from Supabase dashboard
2. Ensure database schema is created
3. Check Supabase project status

## 📊 Monitoring & Logs

### Backend Logs
```bash
# See what the backend is doing
# Check for API call logs, database queries, etc.
# Look in terminal where you ran: npm run dev
```

### AI Service Logs
```bash
# See AI service processing
# Check for transcription and analysis results
# Look in terminal where you ran: python app.py
```

### Frontend Logs
```bash
# Browser DevTools Console (F12)
# Check for API errors, React warnings
# Network tab shows all HTTP requests
```

## ✅ Success Indicators

When everything works correctly:

✅ Health checks pass:
```
GET http://localhost:5000/health → {"status":"Backend is running"}
GET http://localhost:5001/health → {"status":"AI service is running"}
```

✅ Uploads complete without errors

✅ Analysis metrics appear (not all zeros/defaults)

✅ Dashboard shows charts with data

✅ PDF downloads successfully

✅ Multiple meetings can be processed

## 🔐 Security Notes

⚠️ Never commit `.env` files to Git

⚠️ `SUPABASE_SERVICE_ROLE_KEY` is SECRET - backend only

⚠️ `GROQ_API_KEY` is SECRET - AI service only

⚠️ `VITE_SUPABASE_ANON_KEY` is public - frontend is OK

Use `.env.example` as template, never commit actual credentials.

## 📱 Electron Desktop App

See [ELECTRON_SETUP.md](frontend/ELECTRON_SETUP.md) for:
- Development with hot reload
- Building installers
- Distribution setup

---

**Last Updated**: February 13, 2026  
**Version**: 1.0.0
