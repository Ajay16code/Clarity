# Complete Setup & Configuration Guide

## 🎯 Overview

This guide walks you through setting up the entire Meeting Analysis SaaS platform from scratch.

**Estimated Setup Time**: 30-45 minutes

---

## 📋 Prerequisites Checklist

Before you start, ensure you have:

- [ ] Node.js 16+ installed ([Download](https://nodejs.org))
- [ ] Python 3.9+ installed ([Download](https://python.org))
- [ ] Git installed ([Download](https://git-scm.com))
- [ ] A code editor (VS Code recommended)
- [ ] A Supabase account ([Sign up](https://supabase.com))
- [ ] A Groq API account ([Sign up](https://console.groq.com))

---

## 🔑 Step 1: Get Your API Keys

### 1.1 Supabase Setup

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Fill in project details and create
4. Wait for project to initialize (2-3 minutes)
5. Go to Settings → API
6. Copy these values:
   - **Project URL** (SUPABASE_URL)
   - **anon public** (SUPABASE_ANON_KEY)
   - Go to Service Role → Copy this (SUPABASE_SERVICE_ROLE_KEY)
7. Go to Settings → Auth → JWT Secret, copy it (SUPABASE_JWT_SECRET)

**Save these securely** - you'll need them soon.

### 1.2 Groq API Setup

1. Go to [console.groq.com](https://console.groq.com)
2. Sign up (free account works)
3. Click "Create API Key"
4. Copy the API key (GROQ_API_KEY)
5. Keep this safe - don't share with anyone

### 1.3 Create Environment Files

Navigate to your project folders and create `.env` files (remove `.example`):

**frontend/.env.local**
```env
VITE_SUPABASE_URL=your-supabase-url-from-step-1.1
VITE_SUPABASE_ANON_KEY=your-anon-key-from-step-1.1
```

**backend/.env**
```env
SUPABASE_URL=your-supabase-url-from-step-1.1
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-from-step-1.1
SUPABASE_JWT_SECRET=your-jwt-secret-from-step-1.1
PORT=5000
```

**ai-service/.env**
```env
GROQ_API_KEY=your-api-key-from-step-1.2
FLASK_ENV=development
```

---

## 🗄️ Step 2: Set Up Database

### 2.1 Create Database Schema

1. Open Supabase Dashboard → SQL Editor
2. Click "New Query"
3. Open `docs/database_schema.sql` and copy ALL contents
4. Paste into Supabase SQL Editor
5. Click "Execute" (green play button)
6. Wait for execution to complete ✓

### 2.2 Create Storage Bucket

1. Go to Supabase Dashboard → Storage
2. Click "New Bucket"
3. Name it: `meeting-audios`
4. Make it public (uncheck "Private")
5. Click Create

**Verify**: You should see the bucket in the list.

---

## 📦 Step 3: Install Dependencies

Open **4 Terminal Windows** for the following steps.

### Terminal 1: AI Service Setup

```bash
cd "d:\Voice Analysis\ai-service"
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
```

**Status**: You should see "(venv)" in your terminal prompt.

### Terminal 2: Backend Setup

```bash
cd "d:\Voice Analysis\backend"
npm install
```

**Status**: Wait for all packages to install.

### Terminal 3: Frontend Setup

```bash
cd "d:\Voice Analysis\frontend"
npm install
```

**Status**: Wait for all packages to install.

---

## 🚀 Step 4: Start Services

### Terminal 1: Start AI Service

```bash
cd "d:\Voice Analysis\ai-service"
# If not already activated:
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate

python app.py
```

**Expected Output**:
```
 * Running on http://localhost:5001
```

### Terminal 2: Start Backend

```bash
cd "d:\Voice Analysis\backend"
npm run dev
```

**Expected Output**:
```
Backend server running on port 5000
```

### Terminal 3: Start Frontend

```bash
cd "d:\Voice Analysis\frontend"
npm run dev
```

**Expected Output**:
```
VITE v5.0.0  ready in 123 ms

➜  Local:   http://localhost:3000/
```

---

## ✅ Step 5: Verify Installation

### 5.1 Check All Services

Open browser developer console (F12) and check:

1. **Frontend Health**: http://localhost:3000/ - Should load login page
2. **Backend Health**: http://localhost:5000/health - Should show `{"status":"Backend is running"}`
3. **AI Service Health**: http://localhost:5001/health - Should show `{"status":"AI service is running"}`

### 5.2 First-Time Test

1. Open http://localhost:3000/
2. Click "Sign Up"
3. Enter email and password
4. Check email for confirmation (check spam folder)
5. Return to app and click "Sign In"
6. After login, you should see the Dashboard

**If you see the Dashboard** - Setup is complete! ✓

---

## 🧪 Step 6: Test Core Features

### Test Voice Upload

1. From Dashboard, click "+ New Meeting"
2. Click "Start Recording" and talk for 10-15 seconds
3. Click "Stop Recording"
4. Click "Upload & Analyze"
5. Wait 2-5 minutes for analysis
6. You should see results with scores

### Test File Upload

1. Prepare an audio file (MP3, WAV, etc.)
2. From Upload page, click file upload area
3. Select your audio file
4. Click "Upload & Analyze"
5. Wait for analysis to complete

### Test Dashboard

1. Return to Dashboard
2. You should see statistics:
   - Total Meetings count
   - High Interest count
   - Medium Risk count
   - Recent meetings list

### Test Management

1. Click "Manage Meetings"
2. You should see a table of your meetings
3. Click "View" on any meeting
4. Details panel should show
5. Click "PDF" to download report

---

## 🔧 Troubleshooting

### Issue: "Port 3000 already in use"

**Solution**:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux  
lsof -i :3000
kill -9 <PID>
```

### Issue: "Cannot find module"

**Solution**:
```bash
npm install  # Run in the affected folder
```

### Issue: "GROQ_API_KEY is undefined"

**Solution**:
1. Verify `.env` file exists in `ai-service/` (NOT `.env.example`)
2. Check that GROQ_API_KEY value is inside the file
3. Stop and restart Python service

### Issue: "Supabase connection failed"

**Solution**:
1. Verify SUPABASE_URL in backend/.env matches your project
2. Verify keys are copied correctly (no extra spaces)
3. Log in to Supabase and check project is active
4. Restart backend: Ctrl+C then `npm run dev`

### Issue: "Invalid token" error

**Solution**:
1. Verify SUPABASE_JWT_SECRET is correct in backend/.env
2. Try logging out and logging back in
3. Check browser console (F12) for detailed error

### Issue: "Meeting analysis stuck at 'Processing...'"

**Solution**:
1. Check if all 3 services are running
2. Check terminal windows for error messages
3. Ensure Groq API key is valid
4. Check network connectivity
5. Restart all services (Ctrl+C and npm run dev)

---

## 📊 Next Steps After Setup

1. **Create test meetings** - Upload 3-5 audio files to build data
2. **Explore Dashboard** - Check statistics and charts
3. **Generate reports** - Download PDF for different meetings
4. **Test features** - Try all buttons and pages
5. **Review code** - Understand the architecture
6. **Customize** - Modify colors, text, analysis prompts

---

## 🚢 Deployment Checklist

Before deploying to production:

- [ ] Test all features thoroughly
- [ ] Set up error logging
- [ ] Configure CORS properly
- [ ] Use strong passwords for Supabase
- [ ] Enable HTTPS
- [ ] Set environment variables on server
- [ ] Update Groq API rate limits
- [ ] Test on actual audio samples
- [ ] Set up database backups
- [ ] Configure CI/CD pipeline

---

## 📚 Useful Commands

```bash
# Frontend
cd frontend
npm run dev          # Start dev server
npm run build        # Create production build
npm run preview      # Preview production build

# Backend
cd backend
npm run dev          # Start with nodemon
npm start            # Start production
npm install          # Install dependencies

# AI Service
cd ai-service
python app.py        # Start service
pip install -r requirements.txt  # Install requirements

# Venv (Python)
python -m venv venv                    # Create
source venv/bin/activate              # Activate (macOS/Linux)
venv\Scripts\activate                 # Activate (Windows)
deactivate                            # Deactivate
```

---

## 🎓 Learning Resources

- **React**: https://react.dev
- **Express.js**: https://expressjs.com
- **Flask**: https://flask.palletsprojects.com
- **Supabase**: https://supabase.com/docs
- **Groq**: https://console.groq.com/docs
- **PostgreSQL**: https://www.postgresql.org/docs/

---

## 💬 Getting Help

1. Check the Troubleshooting section above
2. Read error messages carefully (they usually tell you the problem)
3. Check terminal output for detailed errors
4. Review the project's README.md
5. Check official documentation links above

---

## ✨ Congrats!

You now have a fully functional Meeting Analysis SaaS platform running locally! 🎉

**Next**: Start uploading meetings and exploring the analysis results.

---

**Last Updated**: February 2026
**Setup Version**: 1.0.0
