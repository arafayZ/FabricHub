import { stepsFor } from '../data/products.js'

// Order ka status: bina stitching wale order mein "Stitching" step nahi dikhta
export default function OrderProgress({ status, hasStitching }) {
  const steps = stepsFor(hasStitching)
  const pos = steps.findIndex(s => s.i === status)
  return (<>
    <div className="row" style={{ margin: '16px 0 6px', justifyContent: 'flex-start' }}>{steps.map(s => <span key={s.label} className={'pill' + (s.i <= status ? ' ok' : '')}>{s.label}</span>)}</div>
    <div className="bar"><i style={{ width: ((pos + 1) / steps.length * 100) + '%' }} /></div>
  </>)
}
