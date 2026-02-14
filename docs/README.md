# Meeting Analysis SaaS Platform

A production-ready web application for intelligent voice-based meeting analysis using AI.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Database Setup](#database-setup)
- [Deployment](#deployment)

---

## 🎯 Features

### Core Features
- ✅ User authentication (Email/Password via Supabase)
- ✅ Voice recording (browser-based)
- ✅ Audio file upload (MP3, WAV, M4A)
- ✅ AI-powered speech-to-text conversion
- ✅ Meeting analysis with 10+ metrics:
  - Overall suitability score (0-100)
  - Interest level assessment
  - Confidence and trust scores
  - Sentiment analysis (positive/neutral/negative)
  - Risk classification (low/medium/high)
  - Key insights extraction
  - Red flags identification
  - Future meeting probability
  - Deal suitability recommendation
- ✅ Interactive dashboard with charts
- ✅ Meeting management interface
- ✅ PDF report generation
- ✅ Role-based access control

### Dashboard Features
- Real-time meeting statistics
- Sentiment distribution charts
- Risk distribution analysis
- Score distribution visualization
- Recent meetings list
- Quick filter and search

### Management Features
- Table view of all meetings
- Sort by date or score
- Filter by risk level
- View detailed meeting reports
- Download PDF reports
- Delete meetings

---

## 🛠 Tech Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **React Router** - Navigation
- **Chart.js** - Data visualization
- **Supabase Auth** - Authentication
- **Axios** - HTTP client

### Backend
- **Node.js + Express** - API server
- **Supabase** - Database & authentication
- **Multer** - File upload handling
- **PDFKit** - PDF generation

### AI/NLP
- **Python 3.9+** - AI service
- **Flask** - Web framework
- **Groq API** - LLM-based analysis
- **Whisper** - Speech-to-text

### Database
- **PostgreSQL** (via Supabase)
- **Row-level security (RLS)**
- **Storage buckets** for audio files

---

## 📁 Project Structure

```
Voice Analysis/
├── frontend/                 # React application
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── utils/           # Utilities (API client, Supabase)
│   │   ├── styles/          # CSS stylesheets
│   │   ├── App.jsx          # Main app component
│   │   └── main.jsx         # Entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/                 # Node.js API server
│   ├── server.js            # Main server file
│   ├── package.json
│   └── .env.example
│
├── ai-service/              # Python AI service
│   ├── app.py               # Flask application
│   ├── requirements.txt
│   └── .env.example
│
└── docs/                    # Documentation
    ├── database_schema.sql
    └── SETUP.md
```

---

## 🚀 Installation

### Prerequisites
- Node.js 16+ and npm
- Python 3.9+
- Supabase account
- Groq API key

### 1. Clone Repository

```bash
cd "d:\Voice Analysis"
```

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
```

### 3. Backend Setup

```bash
cd ../backend
npm install
cp .env.example .env
# Edit .env with your Supabase credentials
```

### 4. AI Service Setup

```bash
cd ../ai-service
python -m venv venv
# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env with your Groq API key
```

---

## ⚙️ Configuration

### 1. Supabase Setup

1. Create a new Supabase project
2. Go to SQL Editor and run the SQL from `docs/database_schema.sql`
3. Create a storage bucket named "meeting-audios"
4. Get your credentials:
   - Project URL
   - Anon Key
   - Service Role Key
   - JWT Secret

### 2. Groq API

1. Sign up at https://console.groq.com
2. Create an API key
3. Add to `ai-service/.env`

### 3. Environment Variables

**Frontend** (`frontend/.env.local`):
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

**Backend** (`backend/.env`):
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
SUPABASE_JWT_SECRET=your_jwt_secret
PORT=5000
```

**AI Service** (`ai-service/.env`):
```
GROQ_API_KEY=your_groq_api_key
FLASK_ENV=development
```

---

## 🏃 Running the Application

### Terminal 1: AI Service
```bash
cd ai-service
source venv/bin/activate  # or venv\Scripts\activate on Windows
python app.py
# Runs on http://localhost:5001
```

### Terminal 2: Backend
```bash
cd backend
npm install  # if not done
npm run dev
# Runs on http://localhost:5000
```

### Terminal 3: Frontend
```bash
cd frontend
npm install  # if not done
npm run dev
# Runs on http://localhost:3000
```

Access the application at: **http://localhost:3000**

---

## 📡 API Documentation

### Authentication Endpoints

#### Login
```
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password"
}
```

### Meeting Endpoints

#### Upload Meeting
```
POST /meetings/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

- audio: <audio_file>
- title: "Meeting Title" (optional)
```

**Response:**
```json
{
  "success": true,
  "meeting": {
    "id": "uuid",
    "overall_score": 85,
    "interest_level": 90,
    "sentiment": "positive",
    "risk_level": "low",
    "final_recommendation": "Proceed"
  }
}
```

#### Get Meetings List
```
GET /meetings/list
Authorization: Bearer <token>
```

#### Get Dashboard Data
```
GET /meetings/dashboard
Authorization: Bearer <token>

Response includes:
- meetings: array of recent meetings
- stats: {
    totalMeetings: number,
    highInterest: number,
    mediumRisk: number,
    lowSuitability: number,
    sentiment: object,
    riskDistribution: object,
    scoreDistribution: array
  }
```

#### Get Single Meeting
```
GET /meetings/:id
Authorization: Bearer <token>
```

#### Delete Meeting
```
DELETE /meetings/:id
Authorization: Bearer <token>
```

#### Download PDF Report
```
GET /meetings/:id/pdf
Authorization: Bearer <token>
```

---

## 🗄️ Database Setup

### Run SQL Schema

1. Go to Supabase Dashboard → SQL Editor
2. Create a new query
3. Copy contents from `docs/database_schema.sql`
4. Execute the query

### Tables

#### meetings
- `id` - UUID (primary key)
- `user_id` - UUID (foreign key to auth.users)
- `title` - Text
- `transcript` - Text
- `audio_url` - Text (URL to audio in storage)
- `overall_score` - Integer (0-100)
- `interest_level` - Integer (0-100)
- `confidence_level` - Integer (0-100)
- `trust_score` - Integer (0-100)
- `future_meeting_probability` - Integer (0-100)
- `sentiment` - Text ('positive', 'neutral', 'negative')
- `risk_level` - Text ('low', 'medium', 'high')
- `key_insights` - Text[] (array)
- `red_flags` - Text[] (array)
- `final_recommendation` - Text ('Proceed', 'Follow-up', 'Reject')
- `created_at` - Timestamp
- `updated_at` - Timestamp

---

## 📊 Analysis Metrics Explained

| Metric | Range | Description |
|--------|-------|-------------|
| Overall Score | 0-100 | Combined suitability of the business deal |
| Interest Level | 0-100 | How interested the participant is |
| Confidence Level | 0-100 | How confident the participant seemed |
| Trust Score | 0-100 | Trustworthiness and authenticity |
| Future Meeting Prob. | 0-100 | Likelihood of follow-up meeting |
| Sentiment | positive/neutral/negative | Overall tone of the meeting |
| Risk Level | low/medium/high | Business risk assessment |

---

## 🎯 Recommendation Logic

The system provides one of three recommendations:

- **Proceed**: High interest, low risk, good fit. Move forward confidently.
- **Follow-up**: Medium interest, needs more information. Schedule another meeting.
- **Reject**: Low interest, high risk, poor fit. Not worth pursuing.

---

## 🚀 Deployment

### Frontend Deployment (Vercel)
```bash
cd frontend
npm run build
# Deploy dist/ folder to Vercel
```

### Backend Deployment (Render/Heroku)
```bash
cd backend
# Follow provider's deployment guide
```

### AI Service Deployment (Render/Heroku)
```bash
cd ai-service
# Follow provider's deployment guide
```

---

## 🔒 Security

- ✅ JWT token-based authentication
- ✅ Row-level security (RLS) on database
- ✅ CORS enabled for frontend
- ✅ Environment variables for sensitive data
- ✅ Supabase auth for user management
- ✅ HTTPS recommended for production

---

## 💡 Future Enhancements

- [ ] Real-time meeting recording
- [ ] Speaker identification
- [ ] Multi-language support
- [ ] CRM integration
- [ ] Email notifications
- [ ] Advanced analytics
- [ ] Custom analysis templates
- [ ] Team collaboration features
- [ ] API rate limiting
- [ ] Advanced caching

---

## 🐛 Troubleshooting

### "Cannot find module" errors
```bash
npm install
```

### Port already in use
Change port in config or kill process:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :5000
kill -9 <PID>
```

### Supabase connection issues
- Verify credentials in .env files
- Check Supabase project status
- Ensure database schema is created

### Groq API errors
- Verify API key is valid
- Check API rate limits
- Review Groq documentation

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review error messages in terminal
3. Check Supabase & Groq documentation
4. Create an issue on GitHub

---

## 📝 License

This project is provided as-is for demonstration purposes.

---

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [Express.js Guide](https://expressjs.com)
- [Supabase Docs](https://supabase.com/docs)
- [Groq API](https://console.groq.com)
- [Flask Framework](https://flask.palletsprojects.com)

---

**Last Updated**: February 2026
**Version**: 1.0.0
