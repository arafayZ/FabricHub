import { Link, useParams, useSearchParams } from 'react-router-dom'
import Page from '../components/Page.jsx'
import SizeChart from '../components/SizeChart.jsx'

// Placeholder policy text: apni asli policy se replace karein
const PAGES = {
  yardage: {
    title: 'Yardage guide',
    body: [
      'Women: a standard 3-piece suit needs about 8 to 8.5 m (shirt 2.75-3.0 m, dupatta 2.5-2.75 m, trouser 2.5 m).',
      'Men: a standard suit length is about 4.5 m (kameez 2.5 m, shalwar 2.0 m). Wool and karandi need about 4.75 m.',
      'Exact lengths for each design are listed on its product page under Fabric details.',
    ],
  },
  measurements: {
    title: 'Measurement guide',
    body: [
      'Use a soft tape measure over light clothing. All measurements are in inches. Keep the tape snug but not tight.',
      'Chest: around the fullest part of the chest. Waist: around the natural waist. Hip (women): around the fullest part of the hips. Shoulder: from one shoulder edge to the other, across the back.',
      'Sleeve length: from the shoulder edge to where you want the sleeve to end. Shirt / kameez length: from the top of the shoulder to the desired hem. Trouser / shalwar length: from the waist to the ankle.',
      'If you choose a standard size (S, M, L, XL) we stitch to our standard size chart. If you are unsure, enter custom measurements. We will confirm your measurements before stitching starts.',
    ],
  },
  returns: {
    title: 'Returns',
    body: [
      'Uncut, unstitched fabric can be returned within 7 days of delivery in its original packaging.',
      'Stitched outfits are made to your size or measurements and cannot be returned.',
      'Cut or washed fabric cannot be returned. (Placeholder policy: replace with your final terms.)',
    ],
  },
}

export default function Info() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const g = params.get('gender') === 'men' ? 'men' : 'women'
  const page = PAGES[slug]
  if (!page) return <Page><h1>Page not found</h1><Link to="/" className="btn" style={{ marginTop: 16 }}>Back home</Link></Page>
  return (<Page><div style={{ maxWidth: 640 }}><h1>{page.title}</h1>
    {page.body.map((t, i) => <p key={i} className="mute" style={{ margin: '14px 0' }}>{t}</p>)}
    {slug === 'measurements' && <>
      <div className="opt" style={{ margin: '24px 0 12px' }}>
        <button className={'btn sm' + (g === 'women' ? '' : ' alt')} onClick={() => setParams({ gender: 'women' }, { replace: true })}>Women's size chart</button>
        <button className={'btn sm' + (g === 'men' ? '' : ' alt')} onClick={() => setParams({ gender: 'men' }, { replace: true })}>Men's size chart</button></div>
      <h2 style={{ margin: '0 0 8px' }}>{g === 'men' ? 'Men' : 'Women'}: standard size chart</h2><SizeChart gender={g} /></>}
    <Link to="/catalog" className="btn" style={{ marginTop: 20 }}>Shop the catalog</Link></div></Page>)
}
