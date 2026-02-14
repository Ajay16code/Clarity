# Quick Start Guide

## 5-Minute Setup

### Step 1: Prepare Your Credentials
Before you start, gather:
1. **Supabase**:
   - Go to https://supabase.com
   - Create a new project
   - Note your Project URL and Anon Key from Settings → API

2. **Groq API**:
   - Go to https://console.groq.com
   - Sign up (free)
   - Create an API key

### Step 2: Configure Environment Files

#### Frontend (`frontend/.env.local`)
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_key_here
```

#### Backend (`backend/.env`)
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_key_here
SUPABASE_JWT_SECRET=your_jwt_secret
PORT=5000
```

#### AI Service (`ai-service/.env`)
```
GROQ_API_KEY=your_key_here
FLASK_ENV=development
```

### Step 3: Set Up Database

1. Go to Supabase Dashboard
2. Open SQL Editor
3. Copy and paste contents from `docs/database_schema.sql`
4. Click Execute
5. Go to Storage and create a bucket named `meeting-audios`

### Step 4: Install Dependencies

**Terminal 1 - AI Service:**
```bash
cd ai-service
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python app.py
```

**Terminal 2 - Backend:**
```bash
cd backend
npm install
npm run dev
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm install
npm run dev
```

### Step 5: Access Application

Open browser: **http://localhost:3000**

## First Test

1. Click **Sign Up**
2. Create account with email
3. Verify email (check spam if needed)
4. Log in
5. Click **+ New Meeting**
6. Record or upload an audio file
7. Click **Upload & Analyze**
8. Wait for analysis (2-5 minutes first time)
9. View results in Dashboard

## Troubleshooting Quick Fixes

### Error: "Cannot find module"
```bash
npm install  # in frontend or backend folder
```

### Error: "Connection refused"
- Make sure all 3 services are running in separate terminals
- Check ports: Frontend (3000), Backend (5000), AI Service (5001)

### Error: "GROQ_API_KEY is undefined"
- Create `.env` file in `ai-service` folder (not `.env.example`)
- Restart Python service

### Error: "404 Not Found"
- Check if backend server is running (`npm run dev`)
- Reload page in browser

### Error: "Authentication failed"
- Verify Supabase URL and keys are correct
- Check database table exists (run SQL schema again)

## Next Steps

1. Visit Dashboard to see your meeting analysis
2. Upload multiple meetings to see trends
3. Check Management page for detailed reports
4. Download PDF reports for sharing

## Production Checklist

- [ ] Use strong passwords in Supabase
- [ ] Enable HTTPS
- [ ] Set up environment variables on server
- [ ] Configure CORS properly
- [ ] Set up database backups
- [ ] Monitor API usage
- [ ] Set up error logging
- [ ] Test all features thoroughly

## Getting Help

1. Check error messages in browser console (F12)
2. Check terminal output for errors
3. Verify all credentials are correct
4. Ensure all services are running
5. Review docs/README.md for detailed info

---

**Ready to analyze meetings? Let's go!** 🚀
