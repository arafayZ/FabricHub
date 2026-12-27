import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import {
  fetchProducts, createOrder, myOrders, ownerOrders, advanceOrderApi, getWishlist, toggleWishlist,
} from '../api.js'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

// Products, orders aur wishlist ab backend se aate hain.
// Products aane tak loading dikhta hai; backend so raha ho to har 5 second baad dobara try.
export function StoreProvider({ children }) {
  const { user } = useAuth()
  const uid = user?.id
  const role = user?.role
  const [remote, setRemote] = useState(null)
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState({ uid: null, orders: [], wish: [] })

  // Products: pehli baar aur har baar jab tab par wapas aayein
  const refreshProducts = useCallback(() => fetchProducts().then(list => { if (list) setRemote(list) }), [])
  useEffect(() => {
    let timer, tries = 0, stop = false
    const first = async () => {
      const list = await fetchProducts()
      if (stop) return
      if (list) return setRemote(list)
      if (++tries >= 36) return setFailed(true)
      timer = setTimeout(first, 5000)
    }
    first()
    window.addEventListener('focus', refreshProducts)
    return () => { stop = true; clearTimeout(timer); window.removeEventListener('focus', refreshProducts) }
  }, [refreshProducts])

  // Logged-in user ke orders (customer: apne, owner: sab) aur wishlist
  useEffect(() => {
    if (!uid) return
    const load = async () => {
      try {
        const orders = role === 'seller' ? await ownerOrders() : await myOrders()
        const wish = role === 'customer' ? await getWishlist() : []
        setLoaded({ uid, orders, wish })
      } catch { /* backend band hai ya session khatam */ }
    }
    load()
    window.addEventListener('focus', load)
    return () => window.removeEventListener('focus', load)
  }, [uid, role])

  const mine = loaded.uid === uid ? loaded : { orders: [], wish: [] }
  const patch = fn => setLoaded(cur => fn(cur.uid === uid ? cur : { uid, orders: [], wish: [] }))

  const placeOrder = async payload => {
    const o = await createOrder(payload)
    patch(cur => ({ ...cur, orders: [o, ...cur.orders] }))
    return o
  }
  const advanceOrder = async id => {
    const o = await advanceOrderApi(id)
    patch(cur => ({ ...cur, orders: cur.orders.map(x => x.id === o.id ? o : x) }))
    return o
  }
  const toggleWish = async productId => {
    const ids = await toggleWishlist(productId)
    patch(cur => ({ ...cur, wish: ids }))
  }

  const products = remote ?? []
  const loading = !remote && !failed
  return (
    <Ctx.Provider value={{ products, loading, refreshProducts, orders: mine.orders, wishlist: mine.wish, placeOrder, advanceOrder, toggleWish }}>
      {children}
    </Ctx.Provider>
  )
}
