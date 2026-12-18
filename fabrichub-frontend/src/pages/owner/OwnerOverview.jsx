import { useEffect, useState } from 'react'
import Stat from '../../components/Stat.jsx'
import { pkr, STATUSES } from '../../data/products.js'
import { useStore } from '../../context/StoreContext.jsx'
import { ownerSummary } from '../../api.js'

export default function OwnerOverview({ goto }) {
  const { orders } = useStore()
  const [s, setS] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let alive = true
    ownerSummary().then(x => { if (alive) setS(x) }).catch(e => { if (alive) setError(e.message) })
    return () => { alive = false }
  }, [orders])
  const v = f => s ? f(s) : '…'
  return (<>
    <h1 style={{ fontSize: 32 }}>Sales summary</h1>
    {error && <p className="err">{error}</p>}
    <div className="grid g4">
      <Stat k="Revenue (last 30 days)" v={v(x => pkr(x.revenue30))} />
      <Stat k="Profit (last 30 days)" v={v(x => pkr(x.profit30))} />
      <Stat k="Orders (all time)" v={v(x => x.orders)} />
      <Stat k="Orders in progress" v={v(x => x.pendingOrders)} />
      <Stat k="Units sold" v={v(x => x.unitsSold)} />
      <Stat k="Revenue (all time)" v={v(x => pkr(x.revenue))} />
    </div>
    <div className="card"><div className="row"><h3>Low stock</h3><button className="btn alt sm" onClick={() => goto('inventory')}>Manage stock</button></div>
      {s && s.lowStock.length === 0 && <p className="mute" style={{ marginTop: 8 }}>All products are well stocked.</p>}
      {s && s.lowStock.length > 0 && <table><tbody>{s.lowStock.map(p => <tr key={p.id}><td>{p.name}</td><td><span className="pill bad">{p.stock === 0 ? 'Out of stock' : p.stock + ' left'}</span></td></tr>)}</tbody></table>}</div>
    <div className="card"><div className="row"><h3>Recent orders</h3><button className="btn alt sm" onClick={() => goto('orders')}>All orders</button></div>
      {orders.length === 0 ? <p className="mute" style={{ marginTop: 8 }}>No orders yet.</p> : <table><tbody>
        {orders.slice(0, 5).map(o => <tr key={o.id}><td>{o.id}</td><td>{o.customer}</td><td><span className="pill">{STATUSES[o.status]}</span></td><td>{pkr(o.total)}</td></tr>)}</tbody></table>}</div>
  </>)
}
