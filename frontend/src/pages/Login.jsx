import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import apiClient from '../utils/apiClient'
import '../styles/auth.css'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  // Handle OAuth redirect
  useEffect(() => {
    const handleOAuthCallback = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        localStorage.setItem('access_token', session.access_token)
        navigate('/dashboard')
      }
    }

    handleOAuthCallback()
  }, [navigate])

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (authError) throw authError

      localStorage.setItem('access_token', data.session.access_token)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = async () => {
    setError('')
    setLoading(true)

    try {
      // Call backend endpoint for demo login with auto-confirmation
      const response = await apiClient.post('/auth/demo-login')

      if (response.data.session) {
        localStorage.setItem('access_token', response.data.session.access_token)
        navigate('/dashboard')
      } else {
        setError('Demo login failed. Please try again.')
      }
    } catch (err) {
      console.error('Demo login error:', err)
      setError(err.response?.data?.error || 'Demo login failed. Please try manual signup.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Meeting Analysis Platform</h1>
        <p className="subtitle">Login to your account</p>

        {error && <div className="alert alert-error">{error}</div>}

        <button
          type="button"
          onClick={handleDemoLogin}
          className="btn btn-demo"
          disabled={loading}
        >
          {loading ? 'Loading Demo...' : '🚀 Try Demo Account'}
        </button>

        <div className="divider-simple">OR</div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account? <a href="/signup">Sign up</a>
        </p>
      </div>
    </div>
  )
}
