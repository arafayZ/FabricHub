import { Link } from 'react-router-dom'
import { pkr, soldOut } from '../data/products.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useStore } from '../context/StoreContext.jsx'
import { useAddToBag, useToggleWish } from '../hooks/useShop.js'
import Swatch from './Swatch.jsx'

export default function Card({ p }) {
  const { user } = useAuth()
  const { wishlist } = useStore()
  const addToBag = useAddToBag()
  const toggleWish = useToggleWish()
  const out = soldOut(p)
  const liked = user?.role === 'customer' && wishlist.includes(p.id)
  return (
    <div className="card pcard">
      <div style={{ position: 'relative' }}>
        <Link to={`/product/${p.id}`} style={{ display: 'block' }}><Swatch p={p}><span className="tag">{out ? 'Sold out' : p.tag}</span></Swatch></Link>
        <button className="heart" aria-label={liked ? 'Remove from wishlist' : 'Save to wishlist'} aria-pressed={liked} onClick={() => toggleWish(p)}>{liked ? '♥' : '♡'}</button>
      </div>
      <div className="pbody">
      <p className="mute small">{p.fabric}{p.brand ? ' · ' + p.brand : ''} · {p.stitchable ? 'Unstitched or stitched' : 'Unstitched'}</p>
      <h3><Link className="stretch" to={`/product/${p.id}`}>{p.name}</Link></h3>
      <div className="row pfoot"><b>{pkr(p.price)}</b><button className="btn sm" disabled={out} onClick={() => addToBag(p)}>{out ? 'Sold out' : 'Add to bag'}</button></div>
      </div>
    </div>
  )
}
