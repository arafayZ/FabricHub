import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'

export default function Footer() {
  const { notify } = useCart()
  const [email, setEmail] = useState('')
  const subscribe = () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) return notify('Please enter a valid email address')
    notify('Subscribed: ' + email)
    setEmail('')
  }
  return (<footer className="foot"><div className="wrap grid g4">
    <div><div className="serif" style={{ fontSize: 20 }}>FabricHub Atelier</div><p className="mute small">Curators of exceptional Pakistani unstitched cloth. Hand-picked from artisan mills and weavers.</p></div>
    <div><b>Collections</b><p className="mute small"><Link to="/catalog?fabric=Lawn">Hand-loom Lawn</Link><br /><Link to="/catalog?fabric=Chiffon">Pure Chiffon</Link><br /><Link to="/catalog?fabric=Raw silk">Raw Silk</Link><br /><Link to="/catalog?q=embroidered">Embroidered</Link></p></div>
    <div><b>Concierge</b><p className="mute small"><Link to="/info/yardage">Yardage guide</Link><br /><Link to="/info/measurements">Measurement guide</Link><br /><Link to="/info/returns">Returns</Link><br /><Link to="/track">Track consignment</Link></p></div>
    <div><b>Atelier gazette</b><input placeholder="Your email address" value={email} onChange={e => setEmail(e.target.value)} style={{ margin: '8px 0' }} /><button className="btn sm" onClick={subscribe}>Subscribe</button></div>
  </div></footer>)
}
