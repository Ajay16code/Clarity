import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import apiClient from '../utils/apiClient'
import '../styles/upload.css'

export default function Upload() {
  const [recordedBlob, setRecordedBlob] = useState(null)
  const [file, setFile] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const navigate = useNavigate()

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        chunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        setRecordedBlob(blob)
        stream.getTracks().forEach((track) => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
      setError('')
    } catch (err) {
      setError('Microphone access denied: ' + err.message)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      if (selectedFile.type.startsWith('audio/')) {
        setFile(selectedFile)
        setRecordedBlob(null)
        setError('')
      } else {
        setError('Please select an audio file (mp3, wav, m4a, etc.)')
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!recordedBlob && !file) {
      setError('Please record or upload an audio file')
      return
    }

    setLoading(true)

    try {
      const formData = new FormData()
      const audioBlob = recordedBlob || file

      formData.append('audio', audioBlob)
      formData.append('title', document.getElementById('title').value || 'Meeting')

      // Do NOT set Content-Type manually for FormData - browser will add the correct
      // multipart boundary. Setting it here can break the request.
      const response = await apiClient.post('/meetings/upload', formData)

      setSuccess('Meeting uploaded and analyzing...')
      setTimeout(() => {
        navigate('/dashboard')
      }, 2000)
    } catch (err) {
      const serverMsg = err.response?.data?.error || err.response?.data?.message
      setError('Error uploading meeting: ' + (serverMsg || err.message || 'Network Error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="upload-container">
      <header className="upload-header">
        <h1>Upload or Record Meeting</h1>
        <button className="btn" onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </button>
      </header>

      <div className="upload-content">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="upload-form">
          <div className="form-section">
            <h2>Meeting Information</h2>
            <div className="form-group">
              <label>Meeting Title (Optional)</label>
              <input
                type="text"
                id="title"
                className="input-field"
                placeholder="e.g., Client Meeting with XYZ Corp"
              />
            </div>
          </div>

          <div className="form-section">
            <h2>Record Audio</h2>
            <div className="recording-area">
              <div className="recording-controls">
                {!isRecording && !recordedBlob && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={startRecording}
                  >
                    🎤 Start Recording
                  </button>
                )}
                {isRecording && (
                  <>
                    <span className="recording-indicator">
                      <span className="pulse"></span> Recording...
                    </span>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={stopRecording}
                    >
                      Stop Recording
                    </button>
                  </>
                )}
                {recordedBlob && (
                  <>
                    <p className="success-text">✓ Audio recorded successfully</p>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => setRecordedBlob(null)}
                    >
                      Clear Recording
                    </button>
                  </>
                )}
              </div>

              {recordedBlob && (
                <div className="audio-preview">
                  <audio controls>
                    <source src={URL.createObjectURL(recordedBlob)} type="audio/webm" />
                  </audio>
                </div>
              )}
            </div>
          </div>

          <div className="divider">OR</div>

          <div className="form-section">
            <h2>Upload Audio File</h2>
            <div className="upload-area">
              <input
                type="file"
                id="audio-file"
                accept="audio/*"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
              />
              <label htmlFor="audio-file" className="upload-label">
                <div className="upload-icon">📁</div>
                <p>Click to select or drag and drop</p>
                <p className="upload-hint">MP3, WAV, M4A, or other audio formats</p>
              </label>

              {file && (
                <div className="file-info">
                  <p className="file-name">✓ {file.name}</p>
                  <p className="file-size">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-large"
            disabled={loading || (!recordedBlob && !file)}
          >
            {loading ? 'Processing...' : '✓ Upload & Analyze'}
          </button>
        </form>

        <div className="info-box">
          <h3>How it works:</h3>
          <ol>
            <li>Record a meeting or upload an audio file</li>
            <li>Our AI converts speech to text</li>
            <li>Analyzes the transcript for business insights</li>
            <li>Generates scores and recommendations</li>
            <li>View results in your dashboard</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
