import { Link } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Loading from '../components/Loading.jsx'
import heroBg from '../assets/hero-bg.webp'
import Card from '../components/Card.jsx'
import { useStore } from '../context/StoreContext.jsx'

const PERKS = [
  ['Pure origin', '100% Raw Silk & Lawn', 'Direct from Faisalabad & Multan'],
  ['Master artisans', 'Heirloom Zardozi', 'Over 180 needle hours per piece'],
  ['Yardage integrity', 'Full Bespoke Cut', '3.5m Shirt / 2.5m Trouser & Dupatta'],
  ['Private atelier', 'Custom Dyeing', 'Tailored in Gulberg, Lahore'],
]

const STEPS = [
  ['1. Choose your fabric', 'Browse women’s and men’s fabrics with clear photos, fabric details and prices.'],
  ['2. Unstitched or stitched', 'Take the fabric as it is, or get a stitched outfit made for you.'],
  ['3. Pick a size', 'Choose S, M, L or XL, or enter your own measurements for a custom fit.'],
  ['4. Order and track', 'Pay on delivery or online and follow your order until it arrives.'],
]

export default function Home() {
  const { products, loading } = useStore()
  const women = products.filter(p => p.gender === 'women').slice(0, 4)
  const men = products.filter(p => p.gender === 'men').slice(0, 4)
  return (<><Nav />
    <section className="hero2" style={{ backgroundImage: `url(${heroBg})` }}>
      <div className="hero2-inner">
        <span className="hero2-tag">● The 2026 Festive &amp; Chiffon Loom</span>
        <h1>Timeless Fabrics,<br /><i>Beautifully Chosen</i></h1>
        <p>Curated unstitched masterworks in pure lawn, fine mulberry silk, handspun khaddar, and heirloom gold zardozi embroidery.</p>
        <div className="hero2-cta">
          <Link to="/catalog" className="btn">Explore women’s pret &amp; unstitched</Link>
          <Link to="/men" className="btn alt">Discover men’s latha &amp; boski</Link>
        </div>
        <ul className="hero2-strip">{PERKS.map(([k, t, d]) => <li key={k}><small>{k}</small><strong className="serif">{t}</strong><span>{d}</span></li>)}</ul>
      </div>
    </section>
    <div className="wrap sec"><div className="row"><h2>Women’s fabrics</h2><Link to="/catalog" className="small">View all</Link></div>
      <div style={{ marginTop: 20 }}>{loading ? <Loading /> : women.length ? <div className="grid g4 products">{women.map(p => <Card key={p.id} p={p} />)}</div> : <p className="mute">Products could not be loaded. Please refresh the page.</p>}</div></div>
    <div className="wrap sec"><div className="row"><h2>Men’s fabrics</h2><Link to="/men" className="small">View all</Link></div>
      <div style={{ marginTop: 20 }}>{loading ? <Loading /> : men.length ? <div className="grid g4 products">{men.map(p => <Card key={p.id} p={p} />)}</div> : <p className="mute">Products could not be loaded. Please refresh the page.</p>}</div></div>
    <div className="wrap sec"><h2>How it works</h2>
      <div className="grid g4" style={{ marginTop: 20 }}>{STEPS.map(([t, d]) => <div className="card" key={t}><h3>{t}</h3><p className="mute" style={{ marginTop: 6 }}>{d}</p></div>)}</div>
      <p style={{ marginTop: 16 }}><Link to="/info/measurements" className="small" style={{ textDecoration: 'underline' }}>How to take your measurements</Link></p></div>
    <Footer /></>)
}
