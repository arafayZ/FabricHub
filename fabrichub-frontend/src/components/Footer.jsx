import { Link } from 'react-router-dom'

const COLUMNS = [
  ['Shop', [['Women', '/catalog'], ['Men', '/men'], ['Wishlist', '/wishlist'], ['My account', '/account']]],
  ['Collections', [['Hand-loom Lawn', '/catalog?fabric=Lawn'], ['Pure Chiffon', '/catalog?fabric=Chiffon'], ['Raw Silk', '/catalog?fabric=Raw silk'], ['Embroidered', '/catalog?q=embroidered']]],
  ['Help', [['Yardage guide', '/info/yardage'], ['Measurement guide', '/info/measurements'], ['Returns', '/info/returns'], ['Track order', '/track']]],
]

export default function Footer() {
  return (<footer className="foot">
    <div className="wrap foot-grid">
      <div className="foot-brand">
        <div className="serif foot-logo">FabricHub Atelier</div>
        <p>Curators of exceptional Pakistani unstitched cloth. Hand-picked from artisan mills and weavers.</p>
      </div>
      {COLUMNS.map(([title, links]) => (<nav key={title} aria-label={title}>
        <h4>{title}</h4>
        {links.map(([label, to]) => <Link key={to} to={to}>{label}</Link>)}
      </nav>))}
    </div>
    <div className="wrap foot-base">
      <span>© {new Date().getFullYear()} FabricHub. All rights reserved.</span>
      <span>Cash on delivery · Card payment</span>
    </div>
  </footer>)
}
