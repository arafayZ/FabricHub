import { SIZES, SIZE_CHART, MEASURE_FIELDS } from '../data/products.js'

// Standard size chart (inches). onSelect dein to row par click karke size chun sakte hain.
export default function SizeChart({ gender, selected, onSelect }) {
  const g = gender === 'men' ? 'men' : 'women'
  return (
    <div className="scroll">
      <table>
        <thead><tr><th>Size</th>{MEASURE_FIELDS[g].map(f => <th key={f}>{f}</th>)}</tr></thead>
        <tbody>
          {SIZES.map(s => (
            <tr key={s} onClick={onSelect ? () => onSelect(s) : undefined}
              style={{ cursor: onSelect ? 'pointer' : 'default', background: selected === s ? 'var(--peach)' : undefined }}>
              <td><b>{s}</b></td>{SIZE_CHART[g][s].map((v, i) => <td key={i}>{v}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mute small" style={{ marginTop: 6 }}>All measurements are in inches (finished garment).</p>
    </div>
  )
}
