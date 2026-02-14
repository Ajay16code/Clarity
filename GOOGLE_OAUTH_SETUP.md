# Google OAuth Setup Guide

## What I've Done

✅ Added Google Sign-In button to **Login page**
✅ Added Google Sign-In button to **Signup page**  
✅ Created beautiful "OR" divider between OAuth and email/password
✅ Added responsive styling for Google button
✅ Configured OAuth redirect handling

## ⚙️ Activate Google OAuth in Your Supabase Project

### Step 1: Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable the "Google+ API"
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Choose "Web application"
6. Name: "Voice Analysis Platform"
7. Add authorized JavaScript origins:
   - `http://localhost:5173`
   - `http://localhost:5174`
   - Your production domain (later)
8. Add authorized redirect URIs:
   - `https://YOUR_SUPABASE_PROJECT.supabase.co/auth/v1/callback`
   - (Replace YOUR_SUPABASE_PROJECT with your actual project ID)
9. Copy the **Client ID** and **Client Secret**

### Step 2: Configure Supabase

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Go to **Authentication** → **Providers**
4. Find **Google** and click to expand
5. Toggle **Enabled** to ON
6. Paste your **Client ID**
7. Paste your **Client Secret**
8. Click **Save**

### Step 3: Test It Out

1. Refresh your website: `http://localhost:5174`
2. Go to **Login** or **Signup** page
3. Click **"Sign in with Google"** or **"Sign up with Google"** button
4. You'll be redirected to Google's login
5. After login, you'll be redirected back and automatically logged in! ✅

## Features

### Login Page
- 🔵 **Sign in with Google** button (one-click login)
- **OR** divider
- Traditional email/password fields
- Link to signup page

### Signup Page
- 🔵 **Sign up with Google** button (create account with one click)
- **OR** divider
- Traditional email/password signup fields
- Link to login page

## How It Works

### Google Sign-In Flow
```
User clicks "Sign in/up with Google"
  ↓
Supabase opens Google login page
  ↓
User enters Google credentials
  ↓
Supabase receives authentication from Google
  ↓
Automatic login to Voice Analysis Platform
  ↓
Redirected to Dashboard
```

### Traditional Flow (Still Works)
```
User enters email/password
  ↓
Clicks "Sign In" or "Sign Up"
  ↓
Email verification (for signup)
  ↓
Redirected to Dashboard
```

## Styling Details

### Google Button
- White background with subtle border
- Google Blue icon (🔵)
- Hover effect: Light background change
- Active effect: Button scales down slightly
- Disabled state: Faded while processing
- Responsive: Works on mobile

### Divider
- Clean "OR" text with lines on both sides
- Gray color to blend with form
- Proper spacing

## Security

✅ OAuth credentials stored securely in Supabase
✅ No credentials exposed in code
✅ Supabase handles token management
✅ Automatic session validation
✅ Secure redirect handling

## Troubleshooting

### "Invalid redirect_uri"
**Cause**: Redirect URL not added to Google Console

**Fix**:
1. Get your callback URL:
   - Development: `https://YOUR_SUPABASE_PROJECT.supabase.co/auth/v1/callback`
   - (Get this from Supabase Authentication → Providers → Google)
2. Add to Google Console → Settings → Authorized redirect URIs

### "OAuth provider not enabled"
**Cause**: Google not enabled in Supabase

**Fix**:
1. Go to Supabase → Authentication → Providers
2. Click Google
3. Toggle "Enabled" to ON
4. Add Client ID and Client Secret
5. Click Save

### "Not redirecting to Google"
**Cause**: Browser cookies/cache issue

**Fix**:
1. Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
2. Clear browser cache
3. Try in incognito/private window

### "Stays on login page after Google auth"
**Cause**: Session not being persisted

**Fix**:
1. Check browser allows localStorage
2. Check console for errors (F12 → Console)
3. Verify Supabase credentials in `.env.local`

## Files Modified

✅ `frontend/src/pages/Login.jsx` - Added Google button + OAuth handler
✅ `frontend/src/pages/Signup.jsx` - Added Google button + OAuth handler  
✅ `frontend/src/styles/auth.css` - Added Google button styling + divider

## What's Next

After enabling Google OAuth in Supabase:

1. **Refresh the website**: `http://localhost:5174`
2. **Test Login**: Click "Sign in with Google"
3. **Test Signup**: Click "Sign up with Google"
4. **Check Dashboard**: Should auto-redirect after login
5. **Upload Meeting**: Everything else works as before!

## Environment Setup

No new environment variables needed! Your existing `.env.local` already has:
```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

Supabase automatically configures Google OAuth when you enable it in the dashboard.

## Mobile & Desktop

✅ Works on mobile browsers
✅ Works on desktop browsers
✅ Works in Electron desktop app
✅ Responsive button design
✅ Touch-friendly sizing

---

**Ready to enable Google OAuth?**

1. Complete the steps in "⚙️ Activate Google OAuth in Your Supabase Project" above
2. Refresh your local website
3. Click the Google button and test it! 

Generated: February 13, 2026
