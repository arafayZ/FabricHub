import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth, HOME } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useStore } from '../context/StoreContext.jsx'

// Add to bag: guest ko login par bhejta hai, login ke baad item khud add ho jata hai
export function useAddToBag() {
  const { user } = useAuth()
  const cart = useCart()
  const nav = useNavigate()
  const loc = useLocation()
  // config: { stitched, size, measurements }
  return (p, q = 1, config = {}) => {
    const item = { id: p.id, stitched: !!config.stitched, size: config.size || '', measurements: config.measurements || null }
    if (!user) {
      localStorage.setItem('fh_pending', JSON.stringify({ item, q }))
      cart.notify('Please log in to add items to your bag')
      nav('/login', { state: { from: loc.pathname + loc.search } })
      return
    }
    if (user.role !== 'customer') return cart.notify('Only customer accounts can shop')
    cart.add(item, q)
    cart.notify('Added to bag: ' + p.name)
  }
}

export function useToggleWish() {
  const { user } = useAuth()
  const { notify } = useCart()
  const { toggleWish, wishlist } = useStore()
  const nav = useNavigate()
  const loc = useLocation()
  return async p => {
    if (!user) { notify('Please log in to save items to your wishlist'); nav('/login', { state: { from: loc.pathname + loc.search } }); return }
    if (user.role !== 'customer') return notify('Only customer accounts can use a wishlist')
    const liked = wishlist.includes(p.id)
    try {
      await toggleWish(p.id)
      notify(liked ? 'Removed from wishlist' : 'Saved to wishlist')
    } catch (e) {
      notify(e.message)
    }
  }
}

// Login / signup ke baad: pending item add karo aur sahi page par bhejo
export function useAfterAuth() {
  const cart = useCart()
  const nav = useNavigate()
  const loc = useLocation()
  return role => {
    const from = loc.state?.from
    try {
      const pend = JSON.parse(localStorage.getItem('fh_pending'))
      if (pend?.item && from && role === 'customer') { cart.add(pend.item, pend.q); cart.notify('Item added to your bag') }
    } catch { /* ignore */ }
    localStorage.removeItem('fh_pending')
    nav(from && from !== '/login' && from !== '/signup' ? from : HOME[role], { replace: true })
  }
}
