# Architecture & Visual Guide

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          USER BROWSER                           │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                   REACT FRONTEND (Port 3000)              │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │ │
│  │  │  Login   │  │ Dashboard│  │ Upload   │  │Management│  │ │
│  │  │  Page    │  │          │  │  Page    │  │   Page   │  │ │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │ │
│  │                       ↓ Axios HTTP                        │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                            ↕ HTTP/REST
┌─────────────────────────────────────────────────────────────────┐
│            EXPRESS BACKEND (Port 5000)                          │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │              API Routes & Controllers                      │ │
│  │  • POST /upload       (Audio handling)                     │ │
│  │  • GET /meetings      (List/Dashboard)                     │ │
│  │  • DELETE /meetings   (Management)                         │ │
│  │  • GET /pdf           (Report generation)                  │ │
│  └────────────────────────────────────────────────────────────┘ │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  File        │  │  Supabase    │  │  PDF         │         │
│  │  Upload      │  │  Database    │  │  Generator   │         │
│  │  (Multer)    │  │  (SDK)       │  │  (PDFKit)    │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘
         ↕ Axios                              ↕ SQL
┌─────────────────────────────────────────────────────────────────┐
│       PYTHON AI SERVICE (Port 5001)                             │
│   ┌──────────────────────────────────────────────────────────┐  │
│   │  Flask Application                                       │  │
│   │  • /transcribe - Speech-to-Text                         │  │
│   │  • /analyze - Meeting Analysis with Groq API            │  │
│   └──────────────────────────────────────────────────────────┘  │
│   ┌─────────────────┐  ┌──────────────────┐                    │
│   │ Groq API Client │  │  Analysis Engine │                    │
│   │ (LLM Calls)     │  │  (10+ metrics)   │                    │
│   └─────────────────┘  └──────────────────┘                    │
└─────────────────────────────────────────────────────────────────┘
         ↕ HTTP
┌─────────────────────────────────────────────────────────────────┐
│           SUPABASE (Cloud Services)                             │
│  ┌─────────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  PostgreSQL DB  │  │   Storage    │  │   Auth       │       │
│  │  (Meetings)     │  │  (Audio)     │  │  (JWT/Email) │       │
│  └─────────────────┘  └──────────────┘  └──────────────┘       │
└─────────────────────────────────────────────────────────────────┘
         ↕ API
┌─────────────────────────────────────────────────────────────────┐
│       GROQ CLOUD (LLM Service)                                  │
│   Advanced AI Analysis with Mixtral Model                       │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagrams

### 1. Authentication Flow

```
User
  ↓ Signs up with email
→ Frontend (React)
  ↓ POST /auth/signup
→ Supabase Auth
  ↓ Verification email
→ User Email
  ↓ User clicks link
→ Supabase confirms
  ↓ User logs in
→ Frontend gets JWT token
  ↓ Token stored in localStorage
→ Subsequent API calls include token
```

### 2. Meeting Upload & Analysis Flow

```
User selects audio
  ↓ Click "Upload & Analyze"
→ React sends to Backend
  ↓ POST /meetings/upload (with audio file)
→ Backend receives audio
  ↓ Saves to Supabase Storage
→ Gets public URL
  ↓ Calls AI Service
→ /transcribe endpoint
  ↓ Downloads audio, converts to text
→ /analyze endpoint
  ↓ Sends transcript to Groq
→ Groq returns JSON with metrics
  ↓ Backend saves to database
→ Returns results to Frontend
  ↓ Frontend shows dashboard
→ User sees analysis results
```

### 3. Dashboard Data Fetch

```
User opens Dashboard
  ↓ Component mounts
→ useEffect fires
  ↓ GET /meetings/dashboard
→ Backend queries Supabase
  ↓ Calculates statistics
  ├─ Count meetings by type
  ├─ Count by risk level
  ├─ Count by sentiment
  └─ Distribution buckets
→ Returns meetings + stats
  ↓ Frontend receives
→ Renders charts and cards
  ↓ User sees visualization
```

### 4. Report Generation

```
User clicks "Download PDF"
  ↓ GET /meetings/:id/pdf
→ Backend fetches meeting data
  ↓ Creates PDF document
  ├─ Header and title
  ├─ Summary section
  ├─ Scores section
  ├─ Analysis section
  ├─ Insights & Red flags
  └─ Full transcript
→ Streams PDF to browser
  ↓ Browser downloads file
→ User has PDF report
```

---

## Component Hierarchy

```
App
├── Router
│   ├── Route: /login
│   │   └── Login Component
│   │       ├── Email Input
│   │       ├── Password Input
│   │       └── Submit Button
│   │
│   ├── Route: /signup
│   │   └── Signup Component
│   │       ├── Email Input
│   │       ├── Password Input
│   │       ├── Confirm Password
│   │       └── Submit Button
│   │
│   ├── ProtectedRoute
│   │   ├── Route: /dashboard
│   │   │   └── Dashboard Component
│   │   │       ├── Header
│   │   │       ├── Tabs (Overview/Analytics)
│   │   │       ├── StatsGrid (4 cards)
│   │   │       ├── RecentMeetings (list)
│   │   │       └── Charts (Pie, Doughnut, Bar)
│   │   │
│   │   ├── Route: /upload
│   │   │   └── Upload Component
│   │   │       ├── Recording Section
│   │   │       │   ├── Record Button
│   │   │       │   ├── Stop Button
│   │   │       │   └── Audio Preview
│   │   │       ├── File Upload Section
│   │   │       │   └── File Input
│   │   │       ├── Submit Button
│   │   │       └── Info Box
│   │   │
│   │   └── Route: /management
│   │       └── Management Component
│   │           ├── Header
│   │           ├── Controls (Sort/Filter)
│   │           ├── Meetings Table
│   │           │   ├── Date column
│   │           │   ├── Transcript column
│   │           │   ├── Score column
│   │           │   ├── Interest column
│   │           │   ├── Risk column
│   │           │   └── Actions column
│   │           └── Detail Panel (modal)
│   │               ├── Scores Grid
│   │               ├── Analysis Info
│   │               ├── Key Insights
│   │               ├── Red Flags
│   │               └── Full Transcript
│   │
│   └── Route: /
│       └── Redirect to /dashboard
```

---

## State Management Flow

```
Frontend State:
├── Authentication
│   ├── User (from Supabase Auth)
│   └── Token (JWT in localStorage)
├── Dashboard
│   ├── meetings[] (from API)
│   ├── stats {} (calculated)
│   └── loading (bool)
├── Upload
│   ├── recordedBlob (audio)
│   ├── file (selected file)
│   ├── isRecording (bool)
│   └── loading (bool)
└── Management
    ├── meetings[] (all user meetings)
    ├── selectedMeeting (current view)
    ├── sortBy (date/score)
    └── filterRisk (all/low/medium/high)
```

---

## Database Schema Visualization

```
meetings table
├── id (UUID) - PK
├── user_id (UUID) - FK to auth.users
├── title (text)
├── transcript (text)
├── audio_url (text)
├── overall_score (int 0-100)
├── interest_level (int 0-100)
├── confidence_level (int 0-100)
├── trust_score (int 0-100)
├── future_meeting_probability (int 0-100)
├── sentiment (text: positive|neutral|negative)
├── risk_level (text: low|medium|high)
├── key_insights (text[])
├── red_flags (text[])
├── final_recommendation (text: Proceed|Follow-up|Reject)
├── created_at (timestamp)
└── updated_at (timestamp)

Indexes:
├── PK: id
├── FK: user_id (RLS)
├── idx_meetings_user_id (for filtering)
├── idx_meetings_created_at (for sorting)
└── idx_meetings_risk_level (for filtering)

RLS Policies:
├── SELECT: auth.uid() = user_id
├── INSERT: auth.uid() = user_id
├── UPDATE: auth.uid() = user_id
└── DELETE: auth.uid() = user_id
```

---

## Service Communication Diagram

```
Frontend (3000)
    ↕ REST API (JSON)
Backend (5000)
    ↕ HTTP POST/GET
AI Service (5001)
    ↕ API Calls
Groq Cloud (API)
    ↕ AI Responses
Other Services:
    ↕ SQL Queries
Supabase Cloud
```

---

## Meeting Analysis Pipeline

```
Raw Audio File
    ↓ (Upload via Frontend)
File Storage (Supabase)
    ↓ (Backend requests transcription)
AI Service - Transcribe
    ↓ (Converts audio to text)
Transcript (Text)
    ↓ (Backend sends for analysis)
Groq LLM API
    ↓ (AI analyzes with prompt)
Analysis JSON
{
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
    ↓ (Backend saves to database)
Database (Supabase)
    ↓ (Frontend fetches results)
User Dashboard
    ↓ (Displays with charts)
User Views Results
```

---

## Deployment Architecture (Optional)

```
┌──────────────────────────────────────────────────────────┐
│               Cloud Deployment (Example)                  │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  Frontend Deployment (Vercel)                           │
│  └─> Hosted React app                                   │
│      URL: https://yourdomain.com                        │
│                                                           │
│  Backend Deployment (Render/Heroku/Railway)             │
│  └─> Express API                                         │
│      URL: https://api.yourdomain.com                    │
│                                                           │
│  AI Service Deployment (Render/Railway)                 │
│  └─> Flask app                                           │
│      URL: https://ai.yourdomain.com                     │
│                                                           │
│  Database (Supabase Cloud)                              │
│  └─> Managed PostgreSQL                                 │
│      Automatic backups, SSL, monitoring                 │
│                                                           │
│  Storage (Supabase)                                     │
│  └─> Audio file buckets                                 │
│      CDN delivery, security                             │
│                                                           │
│  External Services                                       │
│  └─> Groq API (LLM)                                     │
│  └─> Email (SendGrid/SES)                               │
│  └─> Monitoring (Sentry/LogRocket)                      │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

---

## File Organization

```
d:\Voice Analysis\
├── frontend/                 ← React UI (Port 3000)
│   ├── src/
│   │   ├── pages/            ← Page components
│   │   ├── components/       ← UI components
│   │   ├── utils/            ← Utilities
│   │   ├── styles/           ← CSS files
│   │   ├── App.jsx           ← Router
│   │   └── main.jsx          ← Entry point
│   ├── package.json
│   └── vite.config.js
│
├── backend/                  ← Node.js API (Port 5000)
│   ├── server.js             ← Main app
│   └── package.json
│
├── ai-service/               ← Python Flask (Port 5001)
│   ├── app.py                ← Main app
│   └── requirements.txt
│
└── docs/                     ← Documentation
    ├── README.md             ← Full guide
    ├── QUICKSTART.md         ← 5-min setup
    ├── SETUP.md              ← Step-by-step
    ├── PROJECT_STRUCTURE.md  ← Architecture
    └── database_schema.sql   ← SQL setup
```

---

## Performance Optimization Points

```
Frontend:
├── Code splitting (lazy routes)
├── Component memoization
├── Chart caching
└── Image optimization

Backend:
├── Database indexes
├── Query optimization
├── Caching layer (Redis)
└── Rate limiting

AI Service:
├── Model caching
├── Parallel processing
├── Queue system
└── Response caching

Database:
├── Connection pooling
├── Index optimization
├── Query execution plans
└── Automatic backups
```

---

## Security Layers

```
Frontend:
├── HTTPS/TLS encryption
├── JWT token validation
├── CORS configuration
└── Content Security Policy

Backend:
├── Token verification (JWT)
├── Input validation
├── SQL injection prevention
├── Rate limiting

Database:
├── Row-Level Security (RLS)
├── User isolation
├── Encrypted connections
└── Access control

API:
├── HTTPS only
├── API key management
├── Request signing
└── Rate limiting
```

---

This architecture ensures:
✅ **Scalability** - Each layer can scale independently
✅ **Reliability** - Managed services handle uptime
✅ **Security** - Multiple security layers
✅ **Performance** - Optimized data flow
✅ **Maintainability** - Clear separation of concerns

