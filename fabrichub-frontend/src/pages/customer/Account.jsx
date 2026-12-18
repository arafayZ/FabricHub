import Page from '../../components/Page.jsx'
import Card from '../../components/Card.jsx'
import OrderProgress from '../../components/OrderProgress.jsx'
import { pkr } from '../../data/products.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { useStore } from '../../context/StoreContext.jsx'

const detail = l => !l.stitched ? 'Unstitched' : l.size === 'CUSTOM' ? 'Stitched, custom: ' + l.measurements : 'Stitched, size ' + l.size

export default function Account() {
  const { user } = useAuth()
  const { orders: mine, products, wishlist } = useStore()
  const saved = products.filter(p => wishlist.includes(p.id))
  const last = mine[0]
  return (<Page><h1 style={{ fontSize: 34 }}>{user.name}</h1>
    <p className="mute">{user.email}</p>
    <div className="grid g2" style={{ marginTop: 20 }}>
      <div className="grid">
        <h2>Order history & tracking</h2>
        {mine.length === 0 && <div className="card"><p className="mute">No orders yet. Your orders will appear here after checkout.</p></div>}
        {mine.map(o => <div className="card" key={o.id}>
          <div className="row"><h3>Order #{o.id}</h3><b>{pkr(o.total)}</b></div>
          <p className="mute small">{new Date(o.date).toLocaleDateString('en-PK')} · {o.pay}</p>
          <ul style={{ margin: '8px 0 0 18px' }}>{o.items.map((l, i) => <li key={i} className="small">{l.name} × {l.q} · {detail(l)}</li>)}</ul>
          {o.notes && <p className="mute small" style={{ marginTop: 6 }}>Your note: {o.notes}</p>}
          <OrderProgress status={o.status} hasStitching={o.hasStitching} /></div>)}
      </div>
      <div className="card" style={{ height: 'fit-content' }}><h3>Delivery address</h3>
        <p className="mute">{last ? `${last.address}, ${last.city}, ${last.province}, Pakistan` : 'Your address will be saved from your first order.'}</p></div></div>
    <h2 style={{ margin: '32px 0 16px' }}>Wishlist</h2>
    {saved.length ? <div className="grid g3">{saved.map(p => <Card key={p.id} p={p} />)}</div> : <p className="mute">Tap the heart on any design to save it here.</p>}</Page>)
}
