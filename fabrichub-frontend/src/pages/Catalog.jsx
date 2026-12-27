import Loading from '../components/Loading.jsx'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Page from '../components/Page.jsx'
import Card from '../components/Card.jsx'
import { useStore } from '../context/StoreContext.jsx'

const BANDS = [['Any price', 0, Infinity], ['Under PKR 15,000', 0, 15000], ['PKR 15,000 – 30,000', 15000, 30000], ['Above PKR 30,000', 30000, Infinity]]

export default function Catalog({ gender = 'women' }) {
  const { products, loading } = useStore()
  const [params, setParams] = useSearchParams()
  const [sort, setSort] = useState('featured')
  const [band, setBand] = useState(0)
  const [color, setColor] = useState('All')
  const [brand, setBrand] = useState('All')
  const fabric = params.get('fabric') || 'All'
  const q = params.get('q') || ''
  const setParam = (k, v) => { const n = new URLSearchParams(params); if (v) n.set(k, v); else n.delete(k); setParams(n, { replace: true }) }

  const all = products.filter(p => p.gender === gender)
  const colors = [...new Set(all.map(p => p.color).filter(Boolean))].sort()
  const brands = [...new Set(all.map(p => p.brand).filter(Boolean))].sort()
  const [, lo, hi] = BANDS[band]
  let list = all.filter(p => (fabric === 'All' || p.fabric === fabric) && (color === 'All' || p.color === color) && (brand === 'All' || p.brand === brand)
    && p.price >= lo && p.price < hi && (p.name + ' ' + p.fabric + ' ' + p.color + ' ' + p.brand).toLowerCase().includes(q.toLowerCase()))
  if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price)
  if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price)
  const title = gender === 'men' ? "Men's fabrics" : "Women's fabrics"

  return (<Page><h1>{title}</h1>
    <p className="mute" style={{ margin: '8px 0 20px' }}>Showing {list.length} of {all.length} designs</p>
    <div className="filters">
      <input placeholder="Search designs" value={q} onChange={e => setParam('q', e.target.value)} aria-label="Search" />
      <select value={color} onChange={e => setColor(e.target.value)} aria-label="Colour"><option value="All">All colours</option>{colors.map(c => <option key={c}>{c}</option>)}</select>
      <select value={brand} onChange={e => setBrand(e.target.value)} aria-label="Brand"><option value="All">All brands</option>{brands.map(b => <option key={b}>{b}</option>)}</select>
      <select value={band} onChange={e => setBand(+e.target.value)} aria-label="Price range">{BANDS.map((b, i) => <option key={b[0]} value={i}>{b[0]}</option>)}</select>
      <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort"><option value="featured">Sort: Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
    </div>
    <div className="layout"><aside className="card" style={{ height: 'fit-content' }}><b>Fabric type</b>
      {['All', ...new Set(all.map(p => p.fabric))].map(x => <label key={x} style={{ display: 'block', margin: '8px 0' }}><input type="radio" name="f" checked={fabric === x} onChange={() => setParam('fabric', x === 'All' ? '' : x)} style={{ width: 'auto', marginRight: 8 }} />{x}</label>)}</aside>
      {loading ? <Loading /> : list.length ? <div className="grid g3 products">{list.map(p => <Card key={p.id} p={p} />)}</div> : <p className="mute">No designs match your filters.</p>}</div></Page>)
}
