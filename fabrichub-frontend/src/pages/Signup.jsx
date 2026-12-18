import { useState } from 'react'
import { Link, useLocation, Navigate } from 'react-router-dom'
import { useAuth, HOME } from '../context/AuthContext.jsx'
import { useAfterAuth } from '../hooks/useShop.js'

export default function Signup() {
  const { user, signup } = useAuth()
  const after = useAfterAuth()
  const loc = useLocation()
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to={HOME[user.role]} replace />

  const set = k => e => setF({ ...f, [k]: e.target.value })
  const submit = async e => {
    e.preventDefault()
    if (!f.name.trim()) return setError('Please enter your name.')
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setError('Please enter a valid email address.')
    if (f.password.length < 6) return setError('Password must be at least 6 characters.')
    if (f.password !== f.confirm) return setError('Passwords do not match.')
    setBusy(true); setError('')
    try {
      const u = await signup(f.name, f.email, f.password)
      after(u.role)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  return (
    <div className="card" style={{ maxWidth: 420, margin: '0 auto' }}>
      <h1 style={{ fontSize: 30, marginBottom: 6 }}>Create account</h1>
      <p className="mute small" style={{ marginBottom: 16 }}>Customer account for shopping and order tracking</p>
      <form onSubmit={submit}>
        <label className="f">Full name<input value={f.name} onChange={set('name')} /></label>
        <label className="f">Email<input type="email" value={f.email} onChange={set('email')} /></label>
        <label className="f">Password<input type="password" value={f.password} onChange={set('password')} /></label>
        <label className="f">Confirm password<input type="password" value={f.confirm} onChange={set('confirm')} /></label>
        {error && <p className="err">{error}</p>}
        <button className="btn" style={{ width: '100%' }} disabled={busy}>{busy ? 'Creating account…' : 'Sign up'}</button>
      </form>
      <p className="small" style={{ marginTop: 16 }}>Already have an account? <Link to="/login" state={loc.state} style={{ textDecoration: 'underline' }}>Sign in</Link></p>
    </div>
  )
}
