import { Link } from 'react-router-dom'

export default function Footer() {
  return (<footer className="foot"><div className="wrap grid g3">
    <div><div className="serif" style={{ fontSize: 20 }}>FabricHub Atelier</div><p className="mute small">Curators of exceptional Pakistani unstitched cloth. Hand-picked from artisan mills and weavers.</p></div>
    <div><b>Collections</b><p className="mute small"><Link to="/catalog?fabric=Lawn">Hand-loom Lawn</Link><br /><Link to="/catalog?fabric=Chiffon">Pure Chiffon</Link><br /><Link to="/catalog?fabric=Raw silk">Raw Silk</Link><br /><Link to="/catalog?q=embroidered">Embroidered</Link></p></div>
    <div><b>Concierge</b><p className="mute small"><Link to="/info/yardage">Yardage guide</Link><br /><Link to="/info/measurements">Measurement guide</Link><br /><Link to="/info/returns">Returns</Link><br /><Link to="/track">Track consignment</Link></p></div>
  </div></footer>)
}
