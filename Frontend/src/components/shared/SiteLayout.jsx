import { Outlet, ScrollRestoration } from 'react-router-dom'
import Footer from './Footer.jsx'
import Navbar from './Navbar.jsx'

export default function SiteLayout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main><Outlet /></main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}
