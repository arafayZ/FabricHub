import Nav from './Nav.jsx'
import Footer from './Footer.jsx'

export default function Page({ children }) {
  return <><Nav /><main className="wrap sec">{children}</main><Footer /></>
}
