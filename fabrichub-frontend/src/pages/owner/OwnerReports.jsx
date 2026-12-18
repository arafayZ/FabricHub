import { useEffect, useState } from 'react'
import Stat from '../../components/Stat.jsx'
import { pkr } from '../../data/products.js'
import { useCart } from '../../context/CartContext.jsx'
import { ownerReport } from '../../api.js'

// Sales aur profit report (profit = retail price + stitching charge − wholesale cost − tailor cost)
export default function OwnerReports() {
  const { notify } = useCart()
  const [days, setDays] = useState(30)
  const [r, setR] = useState(null)
  useEffect(() => {
    let alive = true
    ownerReport(days).then(x => { if (alive) setR(x) }).catch(e => notify(e.message))
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days])

  const exportCsv = () => {
    if (!r) return
    const rows = [['Product', 'Units', 'Revenue (PKR)', 'Profit (PKR)'], ...r.byProduct.map(p => [p.name, p.units, p.revenue, p.profit])]
    const text = rows.map(x => x.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url; a.download = `fabrichub-report-${days}d.csv`; a.click()
    URL.revokeObjectURL(url)
  }
  const max = r ? Math.max(1, ...r.byDay.map(d => d.revenue)) : 1
  const v = f => r ? f(r) : '…'

  return (<>
    <div className="row"><h1 style={{ fontSize: 32 }}>Sales & profit</h1>
      <div className="row" style={{ gap: 8 }}>{[7, 30, 90].map(d => <button key={d} className={'btn sm' + (days === d ? '' : ' alt')} onClick={() => setDays(d)}>Last {d} days</button>)}
        <button className="btn alt sm" onClick={exportCsv}>Export CSV</button></div></div>
    <div className="grid g4">
      <Stat k="Revenue" v={v(x => pkr(x.revenue))} /><Stat k="Cost (fabric + tailor)" v={v(x => pkr(x.cost))} />
      <Stat k="Profit" v={v(x => pkr(x.profit))} /><Stat k="Margin" v={v(x => x.marginPercent + '%')} />
      <Stat k="Orders" v={v(x => x.orders)} /><Stat k="Units sold" v={v(x => x.units)} /></div>
    <div className="card"><h3>Daily revenue</h3>
      {r && <div className="chart" role="img" aria-label="Daily revenue chart">{r.byDay.map(d => <i key={d.date} title={d.date + ': ' + pkr(d.revenue) + ' (profit ' + pkr(d.profit) + ')'} style={{ height: (d.revenue / max * 100) + '%' }} />)}</div>}
      {r && <p className="mute small" style={{ marginTop: 8 }}>{r.byDay[0]?.date} to {r.byDay[r.byDay.length - 1]?.date}. Hover a bar to see the day.</p>}</div>
    <div className="card scroll"><h3>By product</h3>{r && r.byProduct.length === 0 ? <p className="mute" style={{ marginTop: 8 }}>No sales in this period.</p> : <table><thead><tr><th>Product</th><th>Units</th><th>Revenue</th><th>Profit</th></tr></thead><tbody>
      {r && r.byProduct.map(p => <tr key={p.id}><td>{p.name}</td><td>{p.units}</td><td>{pkr(p.revenue)}</td><td>{pkr(p.profit)}</td></tr>)}</tbody></table>}</div>
  </>)
}
