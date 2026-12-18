import { useState } from 'react'
import Page from '../../components/Page.jsx'
import OwnerOverview from './OwnerOverview.jsx'
import OwnerProducts from './OwnerProducts.jsx'
import OwnerInventory from './OwnerInventory.jsx'
import OwnerOrders from './OwnerOrders.jsx'
import OwnerReports from './OwnerReports.jsx'

const TABS = [['overview', 'Overview'], ['products', 'Products'], ['inventory', 'Inventory & stock'], ['orders', 'Orders'], ['reports', 'Sales & profit']]

// Business owner / reseller ka ek dashboard
export default function Owner() {
  const [tab, setTab] = useState('overview')
  return (<Page><div className="layout">
    <aside className="card side" style={{ height: 'fit-content' }}>{TABS.map(([k, label]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{label}</button>)}</aside>
    <div className="grid" style={{ alignContent: 'start' }}>
      {tab === 'overview' && <OwnerOverview goto={setTab} />}
      {tab === 'products' && <OwnerProducts />}
      {tab === 'inventory' && <OwnerInventory />}
      {tab === 'orders' && <OwnerOrders />}
      {tab === 'reports' && <OwnerReports />}
    </div></div></Page>)
}
