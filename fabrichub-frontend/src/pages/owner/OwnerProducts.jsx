import { useEffect, useState } from 'react'
import { pkr } from '../../data/products.js'
import { useCart } from '../../context/CartContext.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { ownerProducts, createProduct, updateProduct, deleteProduct, uploadImage, importExcel } from '../../api.js'

const EMPTY = { name: '', gender: 'women', fabric: '', color: '', brand: '', description: '', price: '', costPrice: '', stock: '', stitchable: true, stitchingCharge: 3500, stitchingCost: 2500, tag: 'New arrival', active: true }

// Add, edit aur remove products (retail price, wholesale cost, stitching charges, photo)
export default function OwnerProducts() {
  const { notify } = useCart()
  const { refreshProducts } = useStore()
  const [list, setList] = useState([])
  const [form, setForm] = useState(null)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    ownerProducts().then(l => { if (alive) setList(l) }).catch(e => notify(e.message))
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const reload = async () => { setList(await ownerProducts()); refreshProducts() }
  const set = k => e => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const open = p => { setFile(null); setForm(p ? { ...p } : { ...EMPTY }) }

  const save = async e => {
    e.preventDefault()
    if (!form.name.trim() || !form.fabric.trim()) return notify('Enter the product name and fabric')
    if (!(+form.price > 0)) return notify('Enter a valid retail price')
    const body = {
      name: form.name.trim(), gender: form.gender, fabric: form.fabric.trim(), color: form.color, brand: form.brand, description: form.description,
      price: +form.price, costPrice: +form.costPrice || 0, stock: Math.floor(+form.stock) || 0,
      stitchable: form.stitchable, stitchingCharge: +form.stitchingCharge || 0, stitchingCost: +form.stitchingCost || 0, tag: form.tag, active: form.active,
    }
    setBusy(true)
    try {
      const saved = form.id ? await updateProduct(form.id, body) : await createProduct(body)
      if (file) await uploadImage(saved.id, file)
      await reload()
      setForm(null); setFile(null)
      notify(form.id ? 'Product updated' : 'Product added')
    } catch (err) { notify(err.message) }
    setBusy(false)
  }
  const remove = async p => {
    if (!window.confirm('Remove "' + p.name + '" from the shop?')) return
    try { await deleteProduct(p.id); await reload(); notify('Product removed') } catch (err) { notify(err.message) }
  }
  const doImport = async () => {
    setBusy(true)
    try { const r = await importExcel(); await reload(); notify(`Excel import: ${r.created} new, ${r.updated} updated`) } catch (err) { notify(err.message) }
    setBusy(false)
  }

  return (<>
    <div className="row"><h1 style={{ fontSize: 32 }}>Products</h1>
      <div><button className="btn alt sm" disabled={busy} onClick={doImport}>Import from Excel</button> <button className="btn sm" onClick={() => open(null)}>Add product</button></div></div>

    {form && <form className="card" onSubmit={save}><h3>{form.id ? 'Edit product' : 'New product'}</h3>
      <div className="grid g3" style={{ margin: '12px 0' }}>
        <label className="f">Name<input value={form.name} onChange={set('name')} /></label>
        <label className="f">Section<select value={form.gender} onChange={set('gender')}><option value="women">Women</option><option value="men">Men</option></select></label>
        <label className="f">Fabric type<input value={form.fabric} onChange={set('fabric')} placeholder="e.g. Lawn" /></label>
        <label className="f">Colour<input value={form.color} onChange={set('color')} /></label>
        <label className="f">Brand<input value={form.brand} onChange={set('brand')} /></label>
        <label className="f">Tag<select value={form.tag} onChange={set('tag')}><option>New arrival</option><option>Bestseller</option><option>Limited</option></select></label>
        <label className="f">Retail price (PKR)<input type="number" value={form.price} onChange={set('price')} /></label>
        <label className="f">Wholesale cost (PKR)<input type="number" value={form.costPrice} onChange={set('costPrice')} /></label>
        <label className="f">Stock<input type="number" value={form.stock} onChange={set('stock')} /></label>
      </div>
      <label className="f">Fabric description<textarea value={form.description} onChange={set('description')} maxLength={1000} /></label>
      <label style={{ display: 'block', margin: '8px 0' }}><input type="checkbox" checked={form.stitchable} onChange={set('stitchable')} style={{ width: 'auto', marginRight: 8 }} />Stitching available for this fabric</label>
      {form.stitchable && <div className="grid g3" style={{ margin: '8px 0' }}>
        <label className="f">Stitching charge to customer (PKR)<input type="number" value={form.stitchingCharge} onChange={set('stitchingCharge')} /></label>
        <label className="f">Tailor cost to you (PKR)<input type="number" value={form.stitchingCost} onChange={set('stitchingCost')} /></label></div>}
      <label style={{ display: 'block', margin: '8px 0' }}><input type="checkbox" checked={form.active} onChange={set('active')} style={{ width: 'auto', marginRight: 8 }} />Visible in the shop</label>
      <label className="f">Photo (JPG, PNG or WebP, max 5 MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setFile(e.target.files[0] || null)} /></label>
      <button className="btn sm" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button> <button type="button" className="btn alt sm" onClick={() => setForm(null)}>Cancel</button></form>}

    <div className="card scroll">{list.length === 0 ? <p className="mute">No products yet.</p> : <table><thead><tr><th>Product</th><th>Retail</th><th>Cost</th><th>Stock</th><th>Stitching</th><th>Shop</th><th></th></tr></thead><tbody>
      {list.map(p => <tr key={p.id}><td>{p.name}<br /><span className="mute small">{p.gender === 'men' ? 'Men' : 'Women'} · {p.fabric}{p.color ? ' · ' + p.color : ''}{p.brand ? ' · ' + p.brand : ''}</span></td>
        <td>{pkr(p.price)}</td><td>{pkr(p.costPrice)}</td><td>{p.stock}</td><td>{p.stitchable ? pkr(p.stitchingCharge) : '—'}</td>
        <td><span className={'pill' + (p.active ? ' ok' : ' bad')}>{p.active ? 'Visible' : 'Hidden'}</span></td>
        <td><button className="btn alt sm" onClick={() => open(p)}>Edit</button> <button className="btn alt sm" onClick={() => remove(p)}>Remove</button></td></tr>)}</tbody></table>}</div>
  </>)
}
