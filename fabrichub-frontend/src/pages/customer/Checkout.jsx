import { useState } from 'react'
import { Link } from 'react-router-dom'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import Page from '../../components/Page.jsx'
import { pkr, unitPrice } from '../../data/products.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { useCart, cartKey } from '../../context/CartContext.jsx'
import { useStore } from '../../context/StoreContext.jsx'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)

const describe = l => !l.stitched ? 'Unstitched fabric' : l.size === 'CUSTOM' ? 'Stitched · custom measurements' : 'Stitched · size ' + l.size

function StripePaymentForm({ order }) {
  const stripe = useStripe()
  const elements = useElements()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!stripe || !elements) return

    setBusy(true)
    setErr('')

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/#/order-confirmed`,
      },
    })

    if (error) {
      setErr(error.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      {err && <p className="err">{err}</p>}
      <button type="submit" className="btn" disabled={!stripe || busy} style={{ marginTop: 16 }}>
        {busy ? 'Processing payment…' : `Pay ${pkr(order.total)}`}
      </button>
    </form>
  )
}

export default function Checkout() {
  const { items, setQty, remove, clear } = useCart()
  const { user } = useAuth()
  const { products, loading, placeOrder, refreshProducts } = useStore()
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: '',
    email: user?.email || '',
    address: '',
    city: '',
    province: 'Sindh',
    pay: 'Cash on delivery',
    notes: ''
  })
  const [err, setErr] = useState('')
  const [order, setOrder] = useState(null)
  const [busy, setBusy] = useState(false)
  const [clientSecret, setClientSecret] = useState(null)

  const lines = items.map(i => {
    const p = products.find(x => x.id === i.id)
    return p && { ...i, key: cartKey(i), p, unit: unitPrice(p, i.stitched) }
  }).filter(Boolean)
  const subtotal = lines.reduce((n, l) => n + l.unit * l.q, 0)
  const shipping = subtotal === 0 || subtotal >= 25000 ? 0 : 500
  const total = subtotal + shipping
  const set = k => e => setForm({ ...form, [k]: e.target.value })

  const place = async () => {
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim() || !form.city.trim()) {
      return setErr('Please fill in name, phone, address and city.')
    }
    if (!/^[+\d][\d\s-]{8,}$/.test(form.phone.trim())) {
      return setErr('Please enter a valid phone number.')
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return setErr('Please enter a valid email address for order confirmation.')
    }

    setBusy(true); setErr('')
    try {
      const o = await placeOrder({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        province: form.province,
        pay: form.pay,
        notes: form.notes.trim(),
        items: lines.map(l => ({
          productId: l.id,
          qty: l.q,
          stitched: l.stitched,
          size: l.stitched ? l.size : null,
          measurements: l.measurements
        })),
      })

      if (form.pay === 'Debit / credit card') {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/payments/create-intent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: o.id })
        })
        const data = await res.json()
        if (!res.ok) {
          setErr(data.error || 'Payment could not be started.')
          setOrder(o)
          setBusy(false)
          clear()
          refreshProducts()
          return
        }
        setClientSecret(data.clientSecret)
      }

      setOrder(o)
      clear()
      refreshProducts()
    } catch (e) {
      setErr(e.message)
    }
    setBusy(false)
  }

  // Card payment -> Stripe Elements
  if (order && form.pay === 'Debit / credit card' && clientSecret) {
    return (
      <Page>
        <div className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
          <h1 style={{ fontSize: 30 }}>Complete payment</h1>
          <p className="mute" style={{ margin: '12px 0 20px' }}>
            Order <b>{order.id}</b> · {pkr(order.total)}
          </p>
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <StripePaymentForm order={order} />
          </Elements>
        </div>
      </Page>
    )
  }

  // Confirmation screen (COD / bank / payment error)
  if (order) return (<Page><div className="card" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
    <h1 style={{ fontSize: 30 }}>Order confirmed</h1>
    {err && <p className="err" style={{ color: 'red' }}>{err}</p>}
    <p className="mute" style={{ margin: '12px 0 20px' }}>
      Order <b>{order.id}</b> · {pkr(order.total)} · {order.pay}{order.hasStitching ? ' · stitching included' : ''}
      <br />A confirmation email has been sent to <b>{form.email}</b>.
    </p>
    <Link to="/account" className="btn">Track in my account</Link>{' '}
    <Link to="/catalog" className="btn alt">Continue shopping</Link>
  </div></Page>)

  if (loading) return <Page><p className="mute" role="status">Loading your bag…</p></Page>
  if (!lines.length) return (<Page><div className="card" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
    <h1 style={{ fontSize: 30 }}>Your bag is empty</h1>
    <p className="mute" style={{ margin: '12px 0 20px' }}>Add something from the catalog to get started.</p>
    <Link to="/catalog" className="btn">Shop the catalog</Link>
  </div></Page>)

  return (<Page><h1>Checkout</h1><div className="layout" style={{ gridTemplateColumns: '1fr 380px', marginTop: 24 }}>
    <div className="grid">
      <div className="card">
        <h3>Your details</h3>
        <label className="f">Full name<input value={form.name} onChange={set('name')} /></label>
        <label className="f">Phone<input value={form.phone} onChange={set('phone')} placeholder="+92 300 0000000" /></label>
        <label className="f">Email<input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" /></label>
      </div>
      <div className="card">
        <h3>Delivery address</h3>
        <label className="f">Address<input value={form.address} onChange={set('address')} placeholder="House, street, area" /></label>
        <div className="grid g3">
          <label className="f">City<input value={form.city} onChange={set('city')} /></label>
          <label className="f">Province
            <select value={form.province} onChange={set('province')}>
              <option>Sindh</option><option>Punjab</option><option>Khyber Pakhtunkhwa</option><option>Balochistan</option>
            </select>
          </label>
        </div>
      </div>
      <div className="card">
        <h3>Order notes</h3>
        <label className="f">Anything we should know? (stitching details, delivery time)
          <textarea value={form.notes} onChange={set('notes')} maxLength={500} />
        </label>
      </div>
      <div className="card">
        <h3>Payment</h3>
        {['Cash on delivery', 'Debit / credit card'].map(m => (
          <label key={m} style={{ display: 'block', margin: '8px 0' }}>
            <input type="radio" name="pay" checked={form.pay === m} onChange={() => setForm({ ...form, pay: m })} style={{ width: 'auto', marginRight: 8 }} />{m}
          </label>
        ))}
      </div>
      {err && <p className="err">{err}</p>}
      <button className="btn" disabled={busy} onClick={place}>{busy ? 'Placing order…' : 'Place order · ' + pkr(total)}</button>
    </div>
    <aside className="card" style={{ height: 'fit-content' }}>
      <h3>Your bag</h3>
      {lines.map(l => <div key={l.key} style={{ margin: '12px 0' }}>
        <div className="row"><span>{l.p.name}<br /><span className="mute small">{describe(l)}</span></span><b>{pkr(l.unit * l.q)}</b></div>
        {l.stitched && l.size === 'CUSTOM' && <p className="mute small">{Object.entries(l.measurements).map(([k, v]) => k + ' ' + v + ' in').join(', ')}</p>}
        <div className="row" style={{ justifyContent: 'flex-start', gap: 8, marginTop: 6 }}>
          <button className="btn alt sm" onClick={() => setQty(l.key, l.q - 1)}>−</button><span>{l.q}</span>
          <button className="btn alt sm" onClick={() => setQty(l.key, l.q + 1)}>+</button>
          <button className="btn alt sm" onClick={() => remove(l.key)}>Remove</button>
        </div>
      </div>)}
      <hr style={{ margin: '16px 0', borderColor: 'var(--line)' }} />
      <div className="row"><span>Subtotal</span><span>{pkr(subtotal)}</span></div>
      <div className="row"><span>Delivery</span><span>{shipping ? pkr(shipping) : 'Free'}</span></div>
      <div className="row stat"><span>Total</span><span>{pkr(total)}</span></div>
    </aside>
  </div></Page>)
}