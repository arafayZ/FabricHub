import { imageFor } from '../data/products.js'

// Product image (agar mojood ho) warna color gradient
export default function Swatch({ p, style, children }) {
  const src = p.image || imageFor(p)
  return (
    <div className="swatch" style={{ '--c1': p.c[0], '--c2': p.c[1], ...style }}>
      {src && <img src={src} alt={p.name} loading="lazy" />}
      {children}
    </div>
  )
}
