import { createContext, useContext, useState } from 'react'

const CartCtx = createContext(null)
export const useCart = () => useContext(CartCtx)
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }

// Cart item = { id, stitched, size, measurements, q }
//   stitched=false: sirf fabric.  stitched=true: size = S/M/L/XL ya CUSTOM (CUSTOM mein measurements object)
export const cartKey = i => [i.id, i.stitched ? i.size : 'U', i.stitched && i.size === 'CUSTOM' ? JSON.stringify(i.measurements) : ''].join('|')

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => load('fh_cart', []).filter(i => typeof i.stitched === 'boolean'))
  const [msg, setMsg] = useState('')

  const save = next => { localStorage.setItem('fh_cart', JSON.stringify(next)); setItems(next) }
  const notify = text => { setMsg(text); setTimeout(() => setMsg(''), 2500) }

  const add = (item, q = 1) => {
    const line = { id: item.id, stitched: !!item.stitched, size: item.stitched ? item.size : '', measurements: item.stitched && item.size === 'CUSTOM' ? item.measurements : null }
    const key = cartKey(line)
    const has = items.find(i => cartKey(i) === key)
    save(has ? items.map(i => cartKey(i) === key ? { ...i, q: i.q + q } : i) : [...items, { ...line, q }])
  }
  const setQty = (key, q) => save(q < 1 ? items.filter(i => cartKey(i) !== key) : items.map(i => cartKey(i) === key ? { ...i, q } : i))
  const remove = key => save(items.filter(i => cartKey(i) !== key))
  const clear = () => save([])
  const count = items.reduce((n, i) => n + i.q, 0)

  return (
    <CartCtx.Provider value={{ items, add, setQty, remove, clear, count, notify }}>
      {children}
      {msg && <div className="toast" role="status">{msg}</div>}
    </CartCtx.Provider>
  )
}
