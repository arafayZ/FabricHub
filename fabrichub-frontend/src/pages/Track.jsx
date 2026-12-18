import { useState } from 'react'
import Page from '../components/Page.jsx'
import OrderProgress from '../components/OrderProgress.jsx'
import { trackOrder } from '../api.js'

export default function Track() {
  const [id, setId] = useState('')
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const search = async e => {
    e.preventDefault()
    if (!id.trim()) return setError('Please enter an order number.')
    setBusy(true); setError(''); setOrder(null)
    try {
      setOrder(await trackOrder(id))
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }
  return (<Page><div style={{ maxWidth: 520 }}><h1>Track your order</h1>
    <form onSubmit={search} style={{ margin: '20px 0' }}><label className="f">Order number<input value={id} onChange={e => setId(e.target.value)} placeholder="FH-1234" /></label><button className="btn" disabled={busy}>{busy ? 'Searching…' : 'Track'}</button></form>
    {error && <p className="err">{error}</p>}
    {order && <div className="card"><h3>Order {order.id}</h3><OrderProgress status={order.status} hasStitching={order.hasStitching} /></div>}</div></Page>)
}
