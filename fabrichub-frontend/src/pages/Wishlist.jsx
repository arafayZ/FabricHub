import Loading from '../components/Loading.jsx'
import { Link } from 'react-router-dom'
import Card from '../components/Card.jsx'
import { useStore } from '../context/StoreContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Wishlist() {
  const { products, wishlist, loading } = useStore()
  const { user } = useAuth()

  const saved = products.filter(p => wishlist?.includes(p.id))

  return (
    <>
      <h1>My Wishlist</h1>
      <p className="mute" style={{ margin: '8px 0 20px' }}>
        {saved.length} saved {saved.length === 1 ? 'article' : 'articles'}
      </p>

      {!user ? (
        <p className="mute">
          Please <Link to="/login">login</Link> as a customer to view your wishlist.
        </p>
      ) : loading ? (<Loading />) : saved.length === 0 ? (
        <div>
          <p className="mute" style={{ marginBottom: 16 }}>
            Your wishlist is empty. Tap the ♡ on any design to save it here.
          </p>
          <Link to="/catalog" className="btn">Shop women</Link>
        </div>
      ) : (
        <div className="grid g3">
          {saved.map(p => <Card key={p.id} p={p} />)}
        </div>
      )}
    </>
  )
}