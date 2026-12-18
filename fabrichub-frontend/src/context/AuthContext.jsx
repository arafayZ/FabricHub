import { createContext, useContext, useEffect, useState } from 'react'
import { loginApi, signupApi } from '../api.js'

export const HOME = { customer: '/account', seller: '/owner' }

const AuthCtx = createContext(null)
export const useAuth = () => useContext(AuthCtx)
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }

// Login/signup ab backend se hota hai. Token 'fh_token' mein, user 'fh_user' mein save hota hai.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (localStorage.getItem('fh_token') ? load('fh_user', null) : null))

  const start = ({ token, user: u }) => {
    localStorage.setItem('fh_token', token)
    localStorage.setItem('fh_user', JSON.stringify(u))
    setUser(u)
    return u
  }
  // Galat password/email par error throw hota hai (e.message user ko dikhayein)
  const login = async (role, email, password) => start(await loginApi(role, email.trim(), password))
  const signup = async (name, email, password) => start(await signupApi(name.trim(), email.trim(), password))
  const logout = () => {
    localStorage.removeItem('fh_token')
    localStorage.removeItem('fh_user')
    setUser(null)
  }

  // Backend ne token reject kiya (expire) to logout kar do
  useEffect(() => {
    const out = () => { localStorage.removeItem('fh_token'); localStorage.removeItem('fh_user'); setUser(null) }
    window.addEventListener('fh:unauthorized', out)
    return () => window.removeEventListener('fh:unauthorized', out)
  }, [])

  return <AuthCtx.Provider value={{ user, login, signup, logout }}>{children}</AuthCtx.Provider>
}
