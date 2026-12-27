import { Link } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Loading from '../components/Loading.jsx'
import hero from '../assets/hero.webp'
import heroMen from '../assets/hero-men.webp'
import Card from '../components/Card.jsx'
import { useStore } from '../context/StoreContext.jsx'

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
    <section className="hero"><div className="wrap hero-grid"><div><h1 style={{ maxWidth: 640 }}>Fabric or a stitched outfit, <i>your choice.</i></h1>
      <p className="mute" style={{ maxWidth: 540, margin: '16px 0 24px' }}>Women’s and men’s fabrics for everyday wear, Eid, seasonal clothing and weddings. Buy the cloth unstitched, or have it stitched to a standard size or your own measurements.</p>
      <Link to="/catalog" className="btn">Shop women</Link> <Link to="/men" className="btn alt">Shop men</Link></div>
      <div className="hero-pics">
        <Link to="/catalog"><img src={hero} alt="Women’s three-piece outfit" /><span>Women</span></Link>
        <Link to="/men"><img src={heroMen} alt="Men’s shalwar kameez" /><span>Men</span></Link>
      </div></div></section>
    <div className="wrap sec"><div className="row"><h2>Women’s fabrics</h2><Link to="/catalog" className="small">View all</Link></div>
      <div style={{ marginTop: 20 }}>{loading ? <Loading /> : women.length ? <div className="grid g4 products">{women.map(p => <Card key={p.id} p={p} />)}</div> : <p className="mute">Products could not be loaded. Please refresh the page.</p>}</div></div>
    <div className="wrap sec"><div className="row"><h2>Men’s fabrics</h2><Link to="/men" className="small">View all</Link></div>
      <div style={{ marginTop: 20 }}>{loading ? <Loading /> : men.length ? <div className="grid g4 products">{men.map(p => <Card key={p.id} p={p} />)}</div> : <p className="mute">Products could not be loaded. Please refresh the page.</p>}</div></div>
    <div className="wrap sec"><h2>How it works</h2>
      <div className="grid g4" style={{ marginTop: 20 }}>{STEPS.map(([t, d]) => <div className="card" key={t}><h3>{t}</h3><p className="mute" style={{ marginTop: 6 }}>{d}</p></div>)}</div>
      <p style={{ marginTop: 16 }}><Link to="/info/measurements" className="small" style={{ textDecoration: 'underline' }}>How to take your measurements</Link></p></div>
    <Footer /></>)
}
