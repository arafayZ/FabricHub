import { useEffect, useState } from 'react'
import { useCart } from '../../context/CartContext.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { ownerProducts, setStock } from '../../api.js'

const LOW = 5

// Stock dekhna aur update karna (customer order par stock khud ghatta hai)
export default function OwnerInventory() {
  const { notify } = useCart()
  const { refreshProducts } = useStore()
  const [list, setList] = useState([])
  const [draft, setDraft] = useState({})

  useEffect(() => {
    let alive = true
    ownerProducts().then(l => { if (alive) setList(l) }).catch(e => notify(e.message))
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const save = async (p, value) => {
    const n = Math.floor(+value)
    if (!(n >= 0)) return notify('Enter a valid stock number')
    try {
      const u = await setStock(p.id, n)
      setList(list.map(x => x.id === p.id ? { ...x, stock: u.stock } : x))
      setDraft(d => { const c = { ...d }; delete c[p.id]; return c })
      refreshProducts()
      notify(p.name + ': stock is now ' + u.stock)
    } catch (e) { notify(e.message) }
  }
  const out = list.filter(p => p.stock <= 0).length
  const low = list.filter(p => p.stock > 0 && p.stock <= LOW).length

  return (<>
    <h1 style={{ fontSize: 32 }}>Inventory & stock</h1>
    <p className="mute">{list.length} products · {out} out of stock · {low} low stock (≤ {LOW})</p>
    <div className="card scroll"><table><thead><tr><th>Product</th><th>In stock</th><th>Status</th><th>Update stock</th></tr></thead><tbody>
      {list.map(p => { const v = draft[p.id] ?? p.stock; return <tr key={p.id}><td>{p.name}</td><td>{p.stock}</td>
        <td><span className={'pill ' + (p.stock <= 0 ? 'bad' : p.stock <= LOW ? 'bad' : 'ok')}>{p.stock <= 0 ? 'Out of stock' : p.stock <= LOW ? 'Low stock' : 'In stock'}</span></td>
        <td><div className="row" style={{ justifyContent: 'flex-start', gap: 8 }}>
          <input type="number" min="0" value={v} onChange={e => setDraft({ ...draft, [p.id]: e.target.value })} style={{ width: 90 }} aria-label={'Stock for ' + p.name} />
          <button className="btn sm" onClick={() => save(p, v)}>Save</button>
          <button className="btn alt sm" onClick={() => save(p, p.stock + 10)}>+10</button></div></td></tr> })}</tbody></table></div>
  </>)
}
