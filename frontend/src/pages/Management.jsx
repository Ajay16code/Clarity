import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import apiClient from '../utils/apiClient'
import '../styles/management.css'

export default function Management() {
  const [meetings, setMeetings] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedMeeting, setSelectedMeeting] = useState(null)
  const [sortBy, setSortBy] = useState('date')
  const [filterRisk, setFilterRisk] = useState('all')
  const navigate = useNavigate()

  useEffect(() => {
    fetchMeetings()
  }, [])

  const fetchMeetings = async () => {
    try {
      const response = await apiClient.get('/meetings/list')
      setMeetings(response.data.meetings)
    } catch (error) {
      console.error('Error fetching meetings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (meetingId) => {
    if (confirm('Are you sure you want to delete this meeting?')) {
      try {
        await apiClient.delete(`/meetings/${meetingId}`)
        setMeetings(meetings.filter((m) => m.id !== meetingId))
        setSelectedMeeting(null)
      } catch (error) {
        console.error('Error deleting meeting:', error)
      }
    }
  }

  const handleDownloadPDF = async (meetingId) => {
    try {
      const response = await apiClient.get(`/meetings/${meetingId}/pdf`, {
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `meeting-${meetingId}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.parentChild.removeChild(link)
    } catch (error) {
      console.error('Error downloading PDF:', error)
    }
  }

  const handleDownloadMP3 = async (meetingId) => {
    try {
      const response = await apiClient.get(`/meetings/${meetingId}/download-mp3`, {
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `meeting-${meetingId}.mp3`)
      document.body.appendChild(link)
      link.click()
      link.parentChild.removeChild(link)
    } catch (error) {
      console.error('Error downloading MP3:', error)
    }
  }

  let filteredMeetings = meetings

  if (filterRisk !== 'all') {
    filteredMeetings = filteredMeetings.filter((m) => m.risk_level === filterRisk)
  }

  if (sortBy === 'score') {
    filteredMeetings.sort((a, b) => b.overall_score - a.overall_score)
  } else if (sortBy === 'date') {
    filteredMeetings.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  }

  return (
    <div className="management-container">
      <header className="management-header">
        <h1>Meeting Management</h1>
        <button className="btn btn-primary" onClick={() => navigate('/upload')}>
          + Upload Meeting
        </button>
      </header>

      <div className="controls">
        <div className="filter-group">
          <label>Sort by:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="date">Date (Newest)</option>
            <option value="score">Score (Highest)</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Filter by Risk:</label>
          <select value={filterRisk} onChange={(e) => setFilterRisk(e.target.value)}>
            <option value="all">All</option>
            <option value="low">Low Risk</option>
            <option value="medium">Medium Risk</option>
            <option value="high">High Risk</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading meetings...</div>
      ) : (
        <div className="management-content">
          <div className="table-container">
            <table className="meetings-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Transcript</th>
                  <th>Overall Score</th>
                  <th>Interest Level</th>
                  <th>Risk Level</th>
                  <th>Sentiment</th>
                  <th>Recommendation</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMeetings.map((meeting) => (
                  <tr key={meeting.id}>
                    <td>{new Date(meeting.created_at).toLocaleDateString()}</td>
                    <td className="transcript-cell">
                      <span
                        className="transcript-preview"
                        onClick={() => setSelectedMeeting(meeting)}
                      >
                        {meeting.transcript?.substring(0, 50)}...
                      </span>
                    </td>
                    <td>
                      <div className={`score-badge ${meeting.risk_level}`}>
                        {meeting.overall_score}
                      </div>
                    </td>
                    <td>{meeting.interest_level}</td>
                    <td>
                      <span className={`badge badge-${meeting.risk_level}`}>
                        {meeting.risk_level}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${meeting.sentiment?.toLowerCase()}`}>
                        {meeting.sentiment}
                      </span>
                    </td>
                    <td>{meeting.final_recommendation}</td>
                    <td className="actions">
                      <button
                        className="btn-small"
                        onClick={() => setSelectedMeeting(meeting)}
                      >
                        View
                      </button>
                      <button
                        className="btn-small"
                        onClick={() => handleDownloadPDF(meeting.id)}
                      >
                        PDF
                      </button>
                      <button
                        className="btn-small"
                        onClick={() => handleDownloadMP3(meeting.id)}
                      >
                        MP3
                      </button>
                      <button
                        className="btn-small btn-danger"
                        onClick={() => handleDelete(meeting.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedMeeting && (
            <div className="detail-panel">
              <div className="detail-header">
                <h2>Meeting Details</h2>
                <button
                  className="close-btn"
                  onClick={() => setSelectedMeeting(null)}
                >
                  ✕
                </button>
              </div>

              <div className="detail-content">
                <div className="detail-section">
                  <h3>Scores</h3>
                  <div className="score-grid">
                    <div className="score-item">
                      <span>Overall</span>
                      <div className="score-value">{selectedMeeting.overall_score}</div>
                    </div>
                    <div className="score-item">
                      <span>Interest</span>
                      <div className="score-value">{selectedMeeting.interest_level}</div>
                    </div>
                    <div className="score-item">
                      <span>Confidence</span>
                      <div className="score-value">{selectedMeeting.confidence_level}</div>
                    </div>
                    <div className="score-item">
                      <span>Trust</span>
                      <div className="score-value">{selectedMeeting.trust_score}</div>
                    </div>
                  </div>
                </div>

                <div className="detail-section">
                  <h3>Analysis</h3>
                  <p>
                    <strong>Sentiment:</strong> {selectedMeeting.sentiment}
                  </p>
                  <p>
                    <strong>Risk Level:</strong>{' '}
                    <span className={`badge badge-${selectedMeeting.risk_level}`}>
                      {selectedMeeting.risk_level}
                    </span>
                  </p>
                  <p>
                    <strong>Recommendation:</strong> {selectedMeeting.final_recommendation}
                  </p>
                </div>

                {selectedMeeting.key_insights && (
                  <div className="detail-section">
                    <h3>Key Insights</h3>
                    <ul>
                      {selectedMeeting.key_insights.map((insight, idx) => (
                        <li key={idx}>{insight}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedMeeting.red_flags && selectedMeeting.red_flags.length > 0 && (
                  <div className="detail-section">
                    <h3>Red Flags</h3>
                    <ul className="red-flags">
                      {selectedMeeting.red_flags.map((flag, idx) => (
                        <li key={idx}>{flag}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="detail-section">
                  <h3>Transcript</h3>
                  <p className="transcript-full">{selectedMeeting.transcript}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
