#!/usr/bin/env python3
"""Create meetings table in Supabase if it doesn't exist"""

import os
from supabase import create_client, Client

# Load from backend .env
SUPABASE_URL = "your_supabase_url_here"
SUPABASE_SERVICE_ROLE_KEY = "your_service_role_key_here"

supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

# Check if table exists
try:
    result = supabase.table("meetings").select("*").limit(1).execute()
    print("✅ Meetings table already exists!")
    print(f"   Found {len(result.data)} rows (or table is empty)")
except Exception as e:
    print(f"❌ Meetings table doesn't exist or error occurred: {str(e)}")
    print("\n📋 To create the table in Supabase:")
    print("   1. Go to: https://app.supabase.com/project/tnalrkyynubyhvuqzk")
    print("   2. Click 'SQL Editor' in the left sidebar")
    print("   3. Click 'New Query'")
    print("   4. Paste the SQL below and click 'Run':\n")
    
    sql = """
CREATE TABLE IF NOT EXISTS public.meetings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title VARCHAR(255),
  transcript TEXT,
  audio_url VARCHAR(500),
  overall_score INTEGER DEFAULT 0,
  interest_level INTEGER DEFAULT 0,
  confidence_level INTEGER DEFAULT 0,
  trust_score INTEGER DEFAULT 0,
  future_meeting_probability INTEGER DEFAULT 0,
  sentiment VARCHAR(50) DEFAULT 'neutral',
  risk_level VARCHAR(50) DEFAULT 'low',
  key_insights TEXT[] DEFAULT ARRAY[]::TEXT[],
  red_flags TEXT[] DEFAULT ARRAY[]::TEXT[],
  final_recommendation TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_meetings_user_id ON public.meetings(user_id);
CREATE INDEX IF NOT EXISTS idx_meetings_created_at ON public.meetings(created_at DESC);

-- Enable RLS
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own meetings" ON public.meetings
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own meetings" ON public.meetings
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own meetings" ON public.meetings
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own meetings" ON public.meetings
  FOR DELETE
  USING (auth.uid() = user_id);
"""
    print(sql)
    print("\nAfter running the SQL, try uploading a meeting again!")
