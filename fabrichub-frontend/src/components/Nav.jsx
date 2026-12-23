import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useStore } from '../context/StoreContext.jsx'
import logo from '../assets/FabricHub-Logo.png'

export default function Nav() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const { wishlist } = useStore()
  const go = useNavigate()
  const [open, setOpen] = useState(false)

  const L = ({ to, children }) => (
    <NavLink to={to} end className={({ isActive }) => isActive ? 'on' : ''}>
      {children}
    </NavLink>
  )

  return (<>
    <div className="top">Complimentary shipping on atelier orders over PKR 25,000</div>
    <nav className="nav">
      <Link to="/" className="logo"><img src={logo} alt="" className="logo-img" />FABRICHUB</Link>
      <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
      <div className={'links' + (open ? ' open' : '')} onClick={() => setOpen(false)}>
        <L to="/">Home</L>
        <L to="/catalog">Women</L>
        <L to="/men">Men</L>
        {user?.role === 'customer' && <L to="/account">Account</L>}
        {(!user || user.role === 'customer') && <L to="/checkout">Bag ({count})</L>}
        {(!user || user.role === 'customer') && <L to="/wishlist">Wishlist ({wishlist?.length || 0})</L>}
        {user?.role === 'seller' && <L to="/owner">Dashboard</L>}
        {user
          ? <><span className="mute small">{user.name} ({user.role === 'seller' ? 'owner' : user.role})</span><button className="btn alt sm" onClick={() => { logout(); go('/') }}>Logout</button></>
          : <><L to="/login">Login</L><L to="/signup">Sign up</L></>}
      </div>
    </nav>
  </>)
}