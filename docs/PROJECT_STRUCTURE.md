# Project Structure Overview

```
Voice Analysis/
│
├── 📱 frontend/                    # React Web Application (Port 3000)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx          # Email/password login
│   │   │   ├── Signup.jsx         # User registration
│   │   │   ├── Dashboard.jsx      # Main dashboard with charts
│   │   │   ├── Upload.jsx         # Voice recording/upload
│   │   │   └── Management.jsx     # Meeting management table
│   │   ├── components/            # Reusable components
│   │   ├── utils/
│   │   │   ├── supabaseClient.jsx # Supabase initialization
│   │   │   └── apiClient.js       # Axios HTTP client
│   │   ├── styles/
│   │   │   ├── global.css         # Global styles
│   │   │   ├── auth.css           # Authentication pages
│   │   │   ├── dashboard.css      # Dashboard styles
│   │   │   ├── management.css     # Management page styles
│   │   │   └── upload.css         # Upload/record styles
│   │   ├── App.jsx                # Main app router
│   │   └── main.jsx               # React entry point
│   ├── index.html
│   ├── vite.config.js             # Vite bundler config
│   └── package.json
│
├── 🔧 backend/                     # Node.js Express API (Port 5000)
│   ├── server.js                  # Main Express server
│   │   ├── POST /meetings/upload  # Upload & analyze meeting
│   │   ├── GET /meetings/list     # Get all user meetings
│   │   ├── GET /meetings/dashboard # Dashboard data
│   │   ├── GET /meetings/:id      # Get meeting details
│   │   ├── DELETE /meetings/:id   # Delete meeting
│   │   └── GET /meetings/:id/pdf  # Generate PDF report
│   ├── package.json
│   └── .env.example               # Environment variables template
│
├── 🤖 ai-service/                  # Python Flask AI Service (Port 5001)
│   ├── app.py
│   │   ├── /transcribe (POST)    # Speech-to-text conversion
│   │   ├── /analyze (POST)       # Meeting analysis with Groq
│   │   └── /health (GET)         # Health check
│   ├── requirements.txt
│   └── .env.example
│
└── 📚 docs/                        # Documentation
    ├── README.md                  # Full documentation
    ├── QUICKSTART.md              # Quick start guide
    ├── database_schema.sql        # Supabase database schema
    └── PROJECT_STRUCTURE.md       # This file

```

## Component Hierarchy

```
App
├── Login (Route: /)
├── Signup (Route: /signup)
├── ProtectedRoute
│   ├── Dashboard (Route: /dashboard)
│   │   ├── StatsGrid (4 stat cards)
│   │   ├── RecentMeetings (list)
│   │   └── ChartsGrid (pie, doughnut, bar charts)
│   ├── Upload (Route: /upload)
│   │   ├── RecordingArea (browser mic)
│   │   ├── UploadArea (file input)
│   │   └── InfoBox (how-it-works)
│   └── Management (Route: /management)
│       ├── ControlsBar (sort, filter)
│       ├── MeetingsTable (all meetings)
│       └── DetailPanel (meeting details)
```

## Data Flow

```
1. User Login
   └─> Supabase Auth
       └─> Store Access Token
           └─> Redirect to Dashboard

2. Upload Meeting
   └─> Frontend uploads audio
       └─> Backend receives file
           └─> Supabase Storage saves audio
               └─> Backend calls AI Service
                   └─> AI converts speech to text
                       └─> AI analyzes transcript with Groq
                           └─> Backend saves results to Supabase
                               └─> Frontend shows results

3. View Dashboard
   └─> Frontend requests dashboard data
       └─> Backend queries Supabase
           └─> Calculates statistics
               └─> Returns meetings & stats
                   └─> Frontend renders charts

4. Download PDF
   └─> Frontend requests PDF
       └─> Backend retrieves meeting data
           └─> Generates PDF with PDFKit
               └─> Sends to frontend
                   └─> Browser downloads
```

## Technology Details

### Frontend
- **React 18**: UI framework for interactive interface
- **Vite**: Ultra-fast build tool
- **React Router**: Client-side routing
- **Chart.js**: Data visualization (bar, pie, doughnut charts)
- **Supabase Auth**: Authentication & user management
- **Axios**: HTTP requests to backend

### Backend
- **Express.js**: RESTful API framework
- **Multer**: File upload handling
- **Supabase SDK**: Database & storage operations
- **PDFKit**: PDF generation
- **JWT**: Token verification
- **CORS**: Cross-origin resource sharing

### AI Service
- **Flask**: Lightweight Python web framework
- **Groq API**: LLM for meeting analysis
- **Whisper**: Speech-to-text models
- **Python**: Request handling & audio processing

### Database
- **PostgreSQL**: Relational database (via Supabase)
- **Row-Level Security**: Data isolation per user
- **Storage Buckets**: Audio file storage
- **Auth Module**: Built-in authentication

## API Endpoint Summary

```
Authentication
  POST /auth/login
  POST /auth/signup
  POST /auth/logout

Meetings
  POST /meetings/upload          # Upload and analyze
  GET /meetings/list              # Get all meetings
  GET /meetings/dashboard         # Dashboard stats
  GET /meetings/:id               # Single meeting
  DELETE /meetings/:id            # Delete
  GET /meetings/:id/pdf           # PDF download

AI Service
  POST /transcribe                # Speech→Text
  POST /analyze                   # Text→Analysis
  GET /health                     # Status check
```

## Database Tables

### meetings
- Core table storing meeting analysis data
- User isolation via RLS policies
- Indexed on user_id and created_at
- Stores transcript, scores, insights, recommendations

## File Upload Flow

1. Frontend captures audio (record or upload)
2. Send to Backend `/meetings/upload`
3. Backend receives audio via Multer
4. Upload to Supabase Storage
5. Get public URL
6. Send URL to AI Service
7. AI Service downloads and processes
8. Get transcript & analysis
9. Backend saves to database
10. Send response to Frontend

## Security Architecture

- Supabase Auth handles user authentication
- JWT tokens verify each API request
- RLS policies ensure users only see their data
- Environment variables protect secret keys
- CORS limits cross-origin requests
- Service keys kept on backend only

## Performance Considerations

- Charts rendered with Chart.js (lightweight)
- Audio upload handled asynchronously
- AI analysis runs on separate service
- Database queries indexed for speed
- Frontend uses React Router for fast navigation
- Lazy loading for large meeting lists

---

For more details, see **README.md** and **QUICKSTART.md**
