import { Routes, Route, Navigate, Link } from 'react-router-dom'
import RequireRole from './components/RequireRole.jsx'
import Page from './components/Page.jsx'
import Home from './pages/Home.jsx'
import Catalog from './pages/Catalog.jsx'
import Product from './pages/Product.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Info from './pages/Info.jsx'
import Track from './pages/Track.jsx'
import Wishlist from './pages/Wishlist.jsx'
import Checkout from './pages/customer/Checkout.jsx'
import Account from './pages/customer/Account.jsx'
import Owner from './pages/owner/Owner.jsx'

export default function App() {
  const R = (roles, el) => <RequireRole roles={roles}>{el}</RequireRole>
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/catalog" element={<Catalog key="women" gender="women" />} />
      <Route path="/men" element={<Catalog key="men" gender="men" />} />
      <Route path="/product/:id" element={<Product />} />
      <Route path="/product" element={<Navigate to="/catalog" replace />} />
      <Route path="/info/:slug" element={<Info />} />
      <Route path="/track" element={<Track />} />
      <Route path="/login" element={<Page><Login /></Page>} />
      <Route path="/signup" element={<Page><Signup /></Page>} />
      <Route path="/wishlist" element={<Page><Wishlist /></Page>} />

      {/* Stripe payment ke baad yahan redirect hota hai */}
      <Route path="/order-confirmed" element={
        <Page>
          <div className="card" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
            <h1 style={{ fontSize: 30 }}>Payment successful</h1>
            <p className="mute" style={{ margin: '12px 0 20px' }}>
              Your payment has been received. Thank you for your order!
            </p>
            <Link to="/account" className="btn">Track in my account</Link>{' '}
            <Link to="/catalog" className="btn alt">Continue shopping</Link>
          </div>
        </Page>
      } />

      {/* Customer */}
      <Route path="/checkout" element={R(['customer'], <Checkout />)} />
      <Route path="/account" element={R(['customer'], <Account />)} />
      {/* Business owner / reseller */}
      <Route path="/owner" element={R(['seller'], <Owner />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}