export default function Loading({ count = 4 }) {
  return (<div role="status">
    <p className="mute small" style={{ marginBottom: 12 }}>Loading products… this can take a minute on the first visit.</p>
    <div className="grid g4 products">{Array.from({ length: count }, (_, i) => <div key={i} className="skel" />)}</div>
  </div>)
}
