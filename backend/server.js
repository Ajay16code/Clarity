import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import { v4 as uuidv4 } from 'uuid'
import axios from 'axios'
import ffmpeg from 'fluent-ffmpeg'
import ffmpegStatic from 'ffmpeg-static'
import jwt from 'jsonwebtoken'
import { createClient } from '@supabase/supabase-js'
import PDFDocument from 'pdfkit'
import fs from 'fs'

dotenv.config()

// Configure ffmpeg binary (ffmpeg-static provides a bundled binary)
try {
  ffmpeg.setFfmpegPath(ffmpegStatic)
} catch (err) {
  console.warn('Could not set ffmpeg path:', err.message)
}

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Multer setup for file uploads
const upload = multer({ storage: multer.memoryStorage() })

// Supabase client
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

// Middleware to verify JWT or validate via Supabase when JWT verification fails
const verifyToken = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]

  if (!token) {
    return res.status(401).json({ error: 'No token provided' })
  }

  // Try local JWT verification first
  try {
    const decoded = jwt.verify(token, process.env.SUPABASE_JWT_SECRET)
    req.user = decoded
    return next()
  } catch (err) {
    console.warn('Local JWT verification failed:', err.message)
  }

  // Fallback: ask Supabase for the user using the service role key
  try {
    const { data, error } = await supabase.auth.getUser(token)
    if (error || !data?.user) {
      console.error('Supabase auth.getUser failed', error)
      return res.status(401).json({ error: 'Invalid token' })
    }

    // Normalize to match jwt.decode shape used elsewhere
    req.user = { sub: data.user.id, email: data.user.email, ...data.user }
    return next()
  } catch (err) {
    console.error('Error validating token with Supabase:', err.message)
    return res.status(401).json({ error: 'Invalid token' })
  }
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Backend is running' })
})

// Demo account login
app.post('/auth/demo-login', async (req, res) => {
  const demoEmail = 'demo@voiceanalysis.com'
  const demoPassword = 'DemoPassword123!'

  try {
    // Try to sign in with demo account
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: demoEmail,
      password: demoPassword,
    })

    if (signInError) {
      if (signInError.message.includes('Invalid login credentials') || signInError.message.includes('Email not confirmed')) {
        // Create demo account if it doesn't exist or needs confirmation
        const { data: signUpData, error: signUpError } = await supabase.auth.signUpWithPassword({
          email: demoEmail,
          password: demoPassword,
        })

        if (signUpError && !signUpError.message.includes('already exists')) {
          throw signUpError
        }

        // Auto-confirm the email for demo account (using admin API)
        try {
          await supabase.auth.admin.updateUserById(signUpData?.user?.id || demoEmail, {
            email_confirm: true,
          })
        } catch (confirmError) {
          console.log('Could not auto-confirm email, trying direct sign-in...')
        }

        // Now sign in
        const { data: finalSignIn, error: finalSignInError } = await supabase.auth.signInWithPassword({
          email: demoEmail,
          password: demoPassword,
        })

        if (finalSignInError) throw finalSignInError

        return res.json({
          success: true,
          session: finalSignIn.session,
          user: finalSignIn.user,
        })
      } else {
        throw signInError
      }
    }

    res.json({
      success: true,
      session: signInData.session,
      user: signInData.user,
    })
  } catch (error) {
    console.error('Demo login error:', error)
    res.status(400).json({ error: error.message || 'Demo login failed' })
  }
})

// Upload meeting audio
app.post('/meetings/upload', verifyToken, upload.single('audio'), async (req, res) => {
  try {
    const userId = req.user.sub
    const audioFile = req.file
    const title = req.body.title || 'Meeting'

    if (!audioFile) {
      return res.status(400).json({ error: 'No audio file provided' })
    }

    // Upload audio to Supabase Storage
    // Preserve original file extension when possible
    let ext = path.extname(audioFile.originalname) || ''
    if (!ext) {
      const mimeMap = {
        'audio/webm': '.webm',
        'audio/wav': '.wav',
        'audio/mpeg': '.mp3',
        'audio/mp3': '.mp3',
        'audio/x-wav': '.wav',
        'audio/ogg': '.ogg',
      }
      ext = mimeMap[audioFile.mimetype] || '.webm'
    }
    const filename = `${uuidv4()}-${Date.now()}${ext}`
    const { data, error: uploadError } = await supabase.storage
      .from('meeting-audios')
      .upload(filename, audioFile.buffer, {
        contentType: audioFile.mimetype,
      })

    if (uploadError) {
      return res.status(500).json({ error: 'Failed to upload audio' })
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from('meeting-audios')
      .getPublicUrl(filename)

    // Call Python AI service for speech-to-text and analysis
    const transcriptionResponse = await axios.post('http://localhost:5001/transcribe', {
      audio_url: publicUrlData.publicUrl,
    })

    const transcript = transcriptionResponse.data.transcript

    // Call Python AI service for analysis
    const analysisResponse = await axios.post('http://localhost:5001/analyze', {
      transcript: transcript,
    })

    const analysis = analysisResponse.data

    // Save to database
    const { data: meeting, error: dbError } = await supabase
      .from('meetings')
      .insert({
        user_id: userId,
        title,
        transcript,
        audio_url: publicUrlData.publicUrl,
        overall_score: analysis.overall_score,
        interest_level: analysis.interest_level,
        confidence_level: analysis.confidence_level,
        trust_score: analysis.trust_score,
        future_meeting_probability: analysis.future_meeting_probability,
        sentiment: analysis.sentiment,
        risk_level: analysis.risk_level,
        key_insights: analysis.key_insights,
        red_flags: analysis.red_flags,
        final_recommendation: analysis.final_recommendation,
      })
      .select()

    if (dbError) {
      return res.status(500).json({ error: 'Failed to save meeting' })
    }

    res.json({
      success: true,
      meeting: meeting[0],
      message: 'Meeting uploaded and analyzed successfully',
    })
  } catch (error) {
    console.error('Upload error:', error)
    res.status(500).json({ error: error.message })
  }
})

// Get meetings list
app.get('/meetings/list', verifyToken, async (req, res) => {
  try {
    const userId = req.user.sub

    const { data: meetings, error } = await supabase
      .from('meetings')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch meetings' })
    }

    res.json({ meetings })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get dashboard data
app.get('/meetings/dashboard', verifyToken, async (req, res) => {
  try {
    const userId = req.user.sub

    const { data: meetings, error } = await supabase
      .from('meetings')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(100)

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch data' })
    }

    // Calculate stats
    const stats = {
      totalMeetings: meetings.length,
      highInterest: meetings.filter((m) => m.interest_level >= 75).length,
      mediumRisk: meetings.filter((m) => m.risk_level === 'medium').length,
      lowSuitability: meetings.filter((m) => m.overall_score < 40).length,
      sentiment: {
        positive: meetings.filter((m) => m.sentiment === 'positive').length,
        neutral: meetings.filter((m) => m.sentiment === 'neutral').length,
        negative: meetings.filter((m) => m.sentiment === 'negative').length,
      },
      riskDistribution: {
        low: meetings.filter((m) => m.risk_level === 'low').length,
        medium: meetings.filter((m) => m.risk_level === 'medium').length,
        high: meetings.filter((m) => m.risk_level === 'high').length,
      },
      scoreDistribution: [
        meetings.filter((m) => m.overall_score < 20).length,
        meetings.filter((m) => m.overall_score >= 20 && m.overall_score < 40).length,
        meetings.filter((m) => m.overall_score >= 40 && m.overall_score < 60).length,
        meetings.filter((m) => m.overall_score >= 60 && m.overall_score < 80).length,
        meetings.filter((m) => m.overall_score >= 80).length,
      ],
    }

    res.json({
      meetings: meetings.slice(0, 10),
      stats,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get single meeting
app.get('/meetings/:id', verifyToken, async (req, res) => {
  try {
    const userId = req.user.sub
    const meetingId = req.params.id

    const { data: meeting, error } = await supabase
      .from('meetings')
      .select('*')
      .eq('id', meetingId)
      .eq('user_id', userId)
      .single()

    if (error || !meeting) {
      return res.status(404).json({ error: 'Meeting not found' })
    }

    res.json(meeting)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Delete meeting
app.delete('/meetings/:id', verifyToken, async (req, res) => {
  try {
    const userId = req.user.sub
    const meetingId = req.params.id

    const { error } = await supabase
      .from('meetings')
      .delete()
      .eq('id', meetingId)
      .eq('user_id', userId)

    if (error) {
      return res.status(500).json({ error: 'Failed to delete meeting' })
    }

    res.json({ success: true, message: 'Meeting deleted' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Generate PDF report
app.get('/meetings/:id/pdf', verifyToken, async (req, res) => {
  try {
    const userId = req.user.sub
    const meetingId = req.params.id

    const { data: meeting, error } = await supabase
      .from('meetings')
      .select('*')
      .eq('id', meetingId)
      .eq('user_id', userId)
      .single()

    if (error || !meeting) {
      return res.status(404).json({ error: 'Meeting not found' })
    }

    // Create PDF
    const doc = new PDFDocument()
    const filename = `meeting-${meetingId}.pdf`
    const filepath = path.join('/tmp', filename)

    doc.pipe(fs.createWriteStream(filepath))

    // Header
    doc.fontSize(24).text('Meeting Analysis Report', { align: 'center' })
    doc.fontSize(11).text('', { align: 'center' })
    doc.fontSize(12).text(`Generated: ${new Date().toLocaleDateString()}`, { align: 'center' })
    doc.moveDown()

    // Summary
    doc.fontSize(14).text('Summary', { underline: true })
    doc.fontSize(11)
    doc.text(`Date: ${new Date(meeting.created_at).toLocaleDateString()}`)
    doc.text(`Title: ${meeting.title || 'Meeting'}`)
    doc.moveDown()

    // Scores
    doc.fontSize(14).text('Performance Scores', { underline: true })
    doc.fontSize(11)
    doc.text(`Overall Score: ${meeting.overall_score}/100`)
    doc.text(`Interest Level: ${meeting.interest_level}/100`)
    doc.text(`Confidence Level: ${meeting.confidence_level}/100`)
    doc.text(`Trust Score: ${meeting.trust_score}/100`)
    doc.text(`Future Meeting Probability: ${meeting.future_meeting_probability}%`)
    doc.moveDown()

    // Analysis
    doc.fontSize(14).text('Analysis', { underline: true })
    doc.fontSize(11)
    doc.text(`Sentiment: ${meeting.sentiment}`)
    doc.text(`Risk Level: ${meeting.risk_level}`)
    doc.text(`Recommendation: ${meeting.final_recommendation}`)
    doc.moveDown()

    // Key Insights
    if (meeting.key_insights && meeting.key_insights.length > 0) {
      doc.fontSize(14).text('Key Insights', { underline: true })
      doc.fontSize(11)
      meeting.key_insights.forEach((insight) => {
        doc.text(`• ${insight}`)
      })
      doc.moveDown()
    }

    // Red Flags
    if (meeting.red_flags && meeting.red_flags.length > 0) {
      doc.fontSize(14).text('Red Flags', { underline: true })
      doc.fontSize(11)
      meeting.red_flags.forEach((flag) => {
        doc.text(`⚠ ${flag}`)
      })
      doc.moveDown()
    }

    // Transcript
    doc.addPage()
    doc.fontSize(14).text('Full Transcript', { underline: true })
    doc.fontSize(10)
    doc.text(meeting.transcript || 'No transcript available')

    doc.end()

    doc.on('finish', () => {
      res.download(filepath, filename, () => {
        fs.unlinkSync(filepath)
      })
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Download meeting audio as MP3 (converts on-the-fly if needed)
app.get('/meetings/:id/download-mp3', verifyToken, async (req, res) => {
  try {
    const userId = req.user.sub
    const meetingId = req.params.id

    const { data: meeting, error } = await supabase
      .from('meetings')
      .select('*')
      .eq('id', meetingId)
      .eq('user_id', userId)
      .single()

    if (error || !meeting) {
      return res.status(404).json({ error: 'Meeting not found' })
    }

    const audioUrl = meeting.audio_url
    if (!audioUrl) {
      return res.status(404).json({ error: 'No audio available for this meeting' })
    }

    // Stream the remote file
    const resp = await axios.get(audioUrl, { responseType: 'stream' })

    // If file already mp3, just forward it
    if (audioUrl.toLowerCase().endsWith('.mp3') || (meeting.audio_url_mime && meeting.audio_url_mime.includes('mpeg'))) {
      res.setHeader('Content-Type', 'audio/mpeg')
      res.setHeader('Content-Disposition', `attachment; filename="meeting-${meetingId}.mp3"`)
      resp.data.pipe(res)
      return
    }

    // Convert to mp3 on-the-fly using ffmpeg
    res.setHeader('Content-Type', 'audio/mpeg')
    res.setHeader('Content-Disposition', `attachment; filename="meeting-${meetingId}.mp3"`)

    ffmpeg(resp.data)
      .format('mp3')
      .audioBitrate(128)
      .on('error', (err) => {
        console.error('FFmpeg conversion error:', err.message)
        res.status(500).end('Conversion error')
      })
      .pipe(res, { end: true })
  } catch (err) {
    console.error('Download MP3 error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

// Start server with retry if port is in use
const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 5000

function startServer(port = DEFAULT_PORT, attempts = 5) {
  try {
    const server = app.listen(port, () => {
      console.log(`Backend server running on port ${port}`)
    })

    server.on('error', (err) => {
      if (err && err.code === 'EADDRINUSE') {
        console.error(`Port ${port} in use.`)
        if (attempts > 0) {
          console.log(`Trying port ${port + 1} (${attempts - 1} attempts left)...`)
          setTimeout(() => startServer(port + 1, attempts - 1), 300)
        } else {
          console.error('No available ports left. Exiting.')
          process.exit(1)
        }
      } else {
        console.error('Server error:', err)
      }
    })
  } catch (err) {
    if (err && err.code === 'EADDRINUSE' && attempts > 0) {
      return startServer(port + 1, attempts - 1)
    }
    console.error('Failed to start server:', err)
    process.exit(1)
  }
}

startServer()
