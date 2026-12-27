import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import Page from '../components/Page.jsx'
import Loading from '../components/Loading.jsx'
import Card from '../components/Card.jsx'
import Swatch from '../components/Swatch.jsx'
import SizeChart from '../components/SizeChart.jsx'
import { pkr, yardage, soldOut, unitPrice, SIZES, MEASURE_FIELDS } from '../data/products.js'
import { useStore } from '../context/StoreContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useAddToBag } from '../hooks/useShop.js'

export default function Product() {
  const { id } = useParams()
  return <ProductView key={id} id={+id} />
}

function ProductView({ id }) {
  const { products, loading } = useStore()
  const { notify } = useCart()
  const addToBag = useAddToBag()
  const navigate = useNavigate()
  const [q, setQ] = useState(1)
  const [stitched, setStitched] = useState(false)
  const [size, setSize] = useState('M')
  const [m, setM] = useState({})
  const p = products.find(x => x.id === id)
  if (!p && loading) return <Page><Loading /></Page>
  if (!p) return <Page><h1>Product not found</h1><p className="mute" style={{ margin: '12px 0' }}>This design is no longer available.</p><Link to="/catalog" className="btn">Back to catalog</Link></Page>

  const out = soldOut(p)
  const fields = MEASURE_FIELDS[p.gender] || MEASURE_FIELDS.women
  const unit = unitPrice(p, stitched)
  const availability = out ? 'Out of stock' : p.stock <= 5 ? `Only ${p.stock} left` : 'In stock'

  const buildMeasurements = () => {
    if (stitched && size === 'CUSTOM') {
      const bad = fields.find(f => !(+m[f] >= 1 && +m[f] <= 120))
      if (bad) {
        notify(`Please enter a valid ${bad.toLowerCase()} (in inches)`)
        return null
      }
      return Object.fromEntries(fields.map(f => [f, +m[f]]))
    }
    return null
  }

  const add = () => {
    const measurements = buildMeasurements()
    if (stitched && size === 'CUSTOM' && measurements === null) return
    addToBag(p, q, { stitched, size: stitched ? size : '', measurements })
  }

  const orderNow = () => {
    const measurements = buildMeasurements()
    if (stitched && size === 'CUSTOM' && measurements === null) return
    addToBag(p, q, { stitched, size: stitched ? size : '', measurements })
    navigate('/checkout')
  }

  return (<Page><div className="pdp"><Swatch p={p} />
    <div><span className="pill">{out ? 'Sold out' : p.tag}</span><h1 style={{ fontSize: 34, margin: '12px 0' }}>{p.name}</h1>
      <p className="mute small">{p.brand}{p.brand && p.fabric ? ' · ' : ''}{p.fabric}{p.color ? ' · ' + p.color : ''}</p>
      <div className="stat" style={{ marginTop: 8 }}>{pkr(unit)}</div>
      <p className={'small'} style={{ color: out ? 'var(--bad)' : p.stock <= 5 ? 'var(--bad)' : 'var(--ok)', margin: '4px 0 12px' }}>{availability}</p>
      {p.description && <p className="mute" style={{ marginBottom: 16 }}>{p.description}</p>}

      <p className="mute small" style={{ margin: '12px 0 6px' }}>Choose how you want it</p>
      <div className="opt">
        <button className={'btn sm' + (!stitched ? '' : ' alt')} onClick={() => setStitched(false)}>Unstitched fabric</button>
        <button className={'btn sm' + (stitched ? '' : ' alt')} disabled={!p.stitchable} onClick={() => setStitched(true)}>Stitched outfit{p.stitchable ? ' (+' + pkr(p.stitchingCharge) + ')' : ''}</button>
      </div>
      {!p.stitchable && <p className="mute small" style={{ marginTop: 6 }}>Stitching is not available for this fabric.</p>}

      {stitched && <div className="card" style={{ margin: '16px 0' }}>
        <b>Choose your size</b>
        <div className="opt" style={{ margin: '8px 0 12px' }}>{[...SIZES, 'CUSTOM'].map(s => <button key={s} className={'btn sm' + (size === s ? '' : ' alt')} onClick={() => setSize(s)}>{s === 'CUSTOM' ? 'Write my own measurements' : s}</button>)}</div>
        {size !== 'CUSTOM' && <>
          <p className="mute small" style={{ marginBottom: 6 }}>Standard size chart. Tap a row to choose that size.</p>
          <SizeChart gender={p.gender} selected={size} onSelect={setSize} />
          <p className="mute small" style={{ marginTop: 6 }}>Selected: <b>{size}</b>. Not sure about the fit? Choose "Write my own measurements". <Link to={`/info/measurements?gender=${p.gender}`} style={{ textDecoration: 'underline' }}>How to measure</Link></p></>}
        {size === 'CUSTOM' && <>
          <p className="mute small" style={{ marginBottom: 6 }}>Enter your measurements in inches.</p>
          <div className="grid g3">{fields.map(f => <label key={f} className="f">{f} (in)<input type="number" min="1" max="120" step="0.5" value={m[f] ?? ''} onChange={e => setM({ ...m, [f]: e.target.value })} /></label>)}</div>
          <p className="mute small">Not sure how to measure? See the <Link to={`/info/measurements?gender=${p.gender}`} style={{ textDecoration: 'underline' }}>measurement guide</Link>. We will confirm your measurements before stitching.</p></>}
      </div>}

      <div className="card" style={{ margin: '16px 0' }}>
        <div className="row"><span>Fabric</span><span>{pkr(p.price)}</span></div>
        {stitched && <div className="row"><span>Stitching charge</span><span>{pkr(p.stitchingCharge)}</span></div>}
        <div className="row"><b>Total per piece</b><b>{pkr(unit)}</b></div>
      </div>

      <div className="row" style={{ justifyContent: 'flex-start', margin: '20px 0' }}>
        <button className="btn alt sm" onClick={() => setQ(Math.max(1, q - 1))}>−</button><b>{q}</b><button className="btn alt sm" onClick={() => setQ(Math.min(Math.max(p.stock, 1), q + 1))}>+</button>
      </div>
      <div className="row" style={{ gap: 12, marginBottom: 20 }}>
        <button className="btn alt" style={{ flex: 1 }} disabled={out} onClick={add}>{out ? 'Out of stock' : 'Add to bag'}</button>
        <button className="btn" style={{ flex: 1 }} disabled={out} onClick={orderNow}>{out ? 'Out of stock' : 'Order now'}</button>
      </div>

      <div className="card"><h3>Fabric details</h3><table><tbody>
        <tr><td>Fabric</td><td>{p.fabric}</td></tr>
        {p.color && <tr><td>Colour</td><td>{p.color}</td></tr>}
        {p.brand && <tr><td>Brand</td><td>{p.brand}</td></tr>}
        {yardage(p).map(r => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td></tr>)}</tbody></table></div></div></div>
    <h2 style={{ margin: '48px 0 16px' }}>More {p.gender === 'men' ? "men's" : "women's"} fabrics</h2>
    <div className="grid g4 products">{products.filter(x => x.id !== p.id && x.gender === p.gender).slice(0, 4).map(x => <Card key={x.id} p={x} />)}</div></Page>)
}