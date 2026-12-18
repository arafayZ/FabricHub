import { useState } from 'react'
import OrderProgress from '../../components/OrderProgress.jsx'
import { pkr, STATUSES } from '../../data/products.js'
import { useCart } from '../../context/CartContext.jsx'
import { useStore } from '../../context/StoreContext.jsx'

const nextOf = o => (o.status === 0 && !o.hasStitching ? 2 : o.status + 1)
const detail = l => !l.stitched ? 'Unstitched' : l.size === 'CUSTOM' ? 'Stitched, custom: ' + l.measurements : 'Stitched, size ' + l.size + (l.measurements ? ' (' + l.measurements + ')' : '')
const csv = rows => rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')

// Orders dekhna, stitching / measurement details tailor ke liye, aur status update karna
export default function OwnerOrders() {
  const { notify } = useCart()
  const { orders, advanceOrder } = useStore()
  const [open, setOpen] = useState(null)

  const advance = async o => {
    try {
      const u = await advanceOrder(o.id)
      notify(o.id + ' → ' + STATUSES[u.status])
    } catch (e) { notify(e.message) }
  }
  const exportCsv = () => {
    if (!orders.length) return notify('No orders to export yet')
    const rows = orders.map(o => [o.id, new Date(o.date).toLocaleDateString('en-PK'), o.customer, o.phone, o.city, o.items.map(l => l.name + ' x' + l.q + ' (' + detail(l) + ')').join(' | '), STATUSES[o.status], o.total])
    const url = URL.createObjectURL(new Blob([csv([['Order', 'Date', 'Customer', 'Phone', 'City', 'Items', 'Status', 'Total (PKR)'], ...rows])], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'fabrichub-orders.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  return (<>
    <div className="row"><h1 style={{ fontSize: 32 }}>Orders</h1><button className="btn alt sm" onClick={exportCsv}>Export CSV</button></div>
    {orders.length === 0 ? <div className="card"><p className="mute">No orders yet. New customer orders will appear here.</p></div> :
      orders.map(o => <div className="card" key={o.id}>
        <div className="row"><div><b>{o.id}</b> <span className="mute small">· {new Date(o.date).toLocaleDateString('en-PK')} · {o.customer} · {o.city}</span></div>
          <div><span className={'pill' + (o.status === 3 ? ' ok' : '')}>{STATUSES[o.status]}</span> {o.hasStitching && <span className="pill">Stitching order</span>} <b style={{ marginLeft: 8 }}>{pkr(o.total)}</b></div></div>
        <div className="row" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
          <button className="btn sm" disabled={o.status === 3} onClick={() => advance(o)}>{o.status === 3 ? 'Delivered' : 'Mark as ' + STATUSES[nextOf(o)]}</button>
          <button className="btn alt sm" onClick={() => setOpen(open === o.id ? null : o.id)}>{open === o.id ? 'Hide details' : 'Details'}</button></div>
        {open === o.id && <div style={{ marginTop: 12 }}>
          <OrderProgress status={o.status} hasStitching={o.hasStitching} />
          <table><tbody>{o.items.map((l, i) => <tr key={i}><td>{l.name} × {l.q}</td><td>{detail(l)}</td><td>{pkr(l.unit * l.q)}</td></tr>)}</tbody></table>
          <p className="small" style={{ marginTop: 8 }}>Contact: {o.customer}, {o.phone}<br />Address: {o.address}, {o.city}, {o.province}<br />Payment: {o.pay}</p>
          {o.notes && <p className="small" style={{ marginTop: 4 }}>Customer note: {o.notes}</p>}</div>}
      </div>)}
  </>)
}
