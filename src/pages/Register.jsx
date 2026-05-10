import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { UserPlus } from 'lucide-react'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '', name: '', weight: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const weight = parseInt(form.weight, 10)
      const daily_water_goal = weight * 33

      const { data, error: authError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
      })
      if (authError) throw authError

      const userId = data.user?.id
      if (!userId) throw new Error('Registration failed. Please try again.')

      const { error: profileError } = await supabase
        .from('user_profiles')
        .insert([{ id: userId, name: form.name, weight, daily_water_goal }])
      if (profileError) throw profileError

      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <div style={{ display: 'inline-flex', padding: 14, borderRadius: 16, background: 'linear-gradient(135deg, var(--green-100), var(--blue-100))', marginBottom: 12 }}>
            <UserPlus size={32} style={{ color: 'var(--green-600)' }} />
          </div>
        </div>
        <h1>Create Account</h1>
        <p className="subtitle">Start tracking your health today</p>

        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              placeholder="John Doe"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Min 6 characters"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
              minLength={6}
            />
          </div>
          <div className="form-group">
            <label>Weight (kg)</label>
            <input
              type="number"
              placeholder="e.g. 70"
              value={form.weight}
              onChange={e => setForm(f => ({ ...f, weight: e.target.value }))}
              required
              min="20"
              max="300"
            />
            {form.weight && (
              <small style={{ color: 'var(--blue-500)', fontSize: '.8rem', marginTop: 4, display: 'block' }}>
                Daily water goal: {parseInt(form.weight, 10) * 33} ml
              </small>
            )}
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-link">
          Already have an account? <Link to="/">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
