import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bar, Pie, Doughnut } from 'react-chartjs-2'
import Chart from 'chart.js/auto'
import apiClient from '../utils/apiClient'
import '../styles/dashboard.css'

export default function Dashboard() {
  const [meetings, setMeetings] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [attemptedDemoLogin, setAttemptedDemoLogin] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    setLoading(true)
    setError(null)

    try {
      const token = localStorage.getItem('access_token')
      if (!token) {
        navigate('/login')
        return
      }

      const response = await apiClient.get('/meetings/dashboard')
      setMeetings(response.data.meetings || [])
      setStats(response.data.stats || null)
    } catch (err) {
      console.error('Error fetching dashboard:', err)
      const msg = err.response?.data?.error || err.message || 'Failed to load dashboard'
      setError(msg)
      setStats(null)

      // If unauthenticated or no data, try demo login once to help development/testing
      if (!attemptedDemoLogin) {
        try {
          setAttemptedDemoLogin(true)
          const resp = await apiClient.post('/auth/demo-login')
          const token = resp.data?.session?.access_token
          if (token) {
            localStorage.setItem('access_token', token)
            // retry once
            await fetchDashboardData()
            return
          }
        } catch (loginErr) {
          console.warn('Demo login attempt failed:', loginErr)
        }
      }
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Loading...</div>

  if (!stats) {
    return (
      <div className="dashboard-container">
        <header className="dashboard-header">
          <h1>Meeting Analysis Dashboard</h1>
          <div className="header-actions">
            <button className="btn btn-primary" onClick={() => navigate('/upload')}>
              + New Meeting
            </button>
            <button className="btn" onClick={() => navigate('/management')}>
              Manage Meetings
            </button>
          </div>
        </header>

        <div className="dashboard-content">
          {error ? (
            <div className="alert alert-error">Error loading dashboard: {error}</div>
          ) : (
            <p className="empty-state">No dashboard data available.</p>
          )}
        </div>
      </div>
    )
  }

  const sentimentLabels = Object.keys(stats.sentiment || {})
  const sentimentData = Object.values(stats.sentiment || {})

  const riskLabels = Object.keys(stats.riskDistribution || {})
  const riskData = Object.values(stats.riskDistribution || {})

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Meeting Analysis Dashboard</h1>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => navigate('/upload')}>
            + New Meeting
          </button>
          <button className="btn" onClick={() => navigate('/management')}>
            Manage Meetings
          </button>
        </div>
      </header>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          Analytics
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="dashboard-content">
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Meetings</h3>
              <div className="stat-value">{stats.totalMeetings}</div>
            </div>
            <div className="stat-card">
              <h3>High Interest</h3>
              <div className="stat-value success">{stats.highInterest}</div>
            </div>
            <div className="stat-card">
              <h3>Medium Risk</h3>
              <div className="stat-value warning">{stats.mediumRisk}</div>
            </div>
            <div className="stat-card">
              <h3>Low Suitability</h3>
              <div className="stat-value danger">{stats.lowSuitability}</div>
            </div>
          </div>

          <div className="recent-meetings">
            <h2>Recent Meetings</h2>
            {meetings.length === 0 ? (
              <p className="empty-state">No meetings yet. Start by uploading a meeting audio.</p>
            ) : (
              <div className="meetings-list">
                {meetings.slice(0, 5).map((meeting) => (
                  <div key={meeting.id} className="meeting-item">
                    <div>
                      <h4>{meeting.title || 'Meeting'}</h4>
                      <p className="meeting-date">{new Date(meeting.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="meeting-score">
                      <div className={`score-badge ${meeting.risk_level}`}>{meeting.overall_score}/100</div>
                      <p className={`recommendation ${meeting.final_recommendation?.toLowerCase()}`}>{meeting.final_recommendation}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="charts-grid">
          <div className="chart-card">
            <h3>Sentiment Distribution</h3>
            <Pie
              data={{
                labels: sentimentLabels,
                datasets: [
                  {
                    data: sentimentData,
                    backgroundColor: ['#28a745', '#ffc107', '#dc3545'],
                  },
                ],
              }}
            />
          </div>

          <div className="chart-card">
            <h3>Risk Distribution</h3>
            <Doughnut
              data={{
                labels: riskLabels,
                datasets: [
                  {
                    data: riskData,
                    backgroundColor: ['#28a745', '#ffc107', '#dc3545'],
                  },
                ],
              }}
            />
          </div>

          {stats.scoreDistribution && (
            <div className="chart-card full-width">
              <h3>Meeting Scores Distribution</h3>
              <Bar
                data={{
                  labels: ['0-20', '20-40', '40-60', '60-80', '80-100'],
                  datasets: [
                    {
                      label: 'Number of Meetings',
                      data: stats.scoreDistribution,
                      backgroundColor: '#667eea',
                    },
                  ],
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
