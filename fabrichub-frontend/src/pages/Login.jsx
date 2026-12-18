import { useState } from 'react'
import { Link, useLocation, Navigate } from 'react-router-dom'
import { useAuth, HOME } from '../context/AuthContext.jsx'
import { useAfterAuth } from '../hooks/useShop.js'

const ROLES = [['customer', 'Customer'], ['seller', 'Owner']]
// Backend pehli baar start hone par ye demo accounts khud banata hai
const DEMO = {
  customer: ['customer@fabrichub.pk', 'customer123'],
  seller: ['owner@fabrichub.pk', 'owner123'],
}

export default function Login() {
  const { user, login } = useAuth()
  const after = useAfterAuth()
  const loc = useLocation()
  const [role, setRole] = useState('customer')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={HOME[user.role]} replace />

  const submit = async e => {
    e.preventDefault()
    if (!email || !password) return setError('Please enter your email and password.')
    setBusy(true); setError('')
    try {
      const u = await login(role, email, password)
      after(u.role)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  const pick = r => { setRole(r); setError(''); setEmail(''); setPassword('') }

  return (
    <div className="card" style={{ maxWidth: 420, margin: '0 auto' }}>
      <h1 style={{ fontSize: 30, marginBottom: 6 }}>Sign in</h1>
      <p className="mute small" style={{ marginBottom: 16 }}>Apna account type select karein</p>
      <div className="row" style={{ gap: 8, marginBottom: 20 }}>
        {ROLES.map(([k, label]) => (
          <button key={k} type="button" className={'btn sm' + (role === k ? '' : ' alt')} style={{ flex: 1 }} onClick={() => pick(k)}>{label}</button>
        ))}
      </div>
      <form onSubmit={submit}>
        <label className="f">Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com" /></label>
        <label className="f">Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" /></label>
        {error && <p className="err">{error}</p>}
        <button className="btn" style={{ width: '100%' }} disabled={busy}>{busy ? 'Signing in…' : 'Login as ' + ROLES.find(r => r[0] === role)[1]}</button>
      </form>
      {role === 'customer' && <p className="small" style={{ marginTop: 16 }}>New customer? <Link to="/signup" state={loc.state} style={{ textDecoration: 'underline' }}>Create an account</Link></p>}
      <p className="mute small" style={{ marginTop: 8 }}>Demo: {DEMO[role][0]} / {DEMO[role][1]}</p>
    </div>
  )
}
