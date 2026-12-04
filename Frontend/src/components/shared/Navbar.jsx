import { useState } from 'react'
import { Briefcase, Menu, X } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

const linkClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition ${
    isActive
      ? 'bg-indigo-50 text-indigo-700'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
  }`

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const closeMenu = () => setMenuOpen(false)
  const handleSignOut = async () => {
    setLogoutError('')
    try {
      await signOut()
      closeMenu()
      navigate('/')
    } catch (error) {
      setLogoutError(error.message)
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5" onClick={closeMenu}>
            <span className="grid size-10 place-items-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200"><Briefcase size={19} strokeWidth={2.5} /></span>
            <span className="text-xl font-extrabold tracking-tight text-slate-950">hirenza<span className="text-indigo-600">.</span></span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            <NavLink to="/jobs" className={linkClass}>Find jobs</NavLink>
            <a href="/#how-it-works" className={linkClass({ isActive: false })}>How it works</a>
            {user?.role === 'recruiter' && <NavLink to="/admin/jobs" className={linkClass}>Employer dashboard</NavLink>}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <>
                <Link to={user.role === 'recruiter' ? '/admin/jobs' : '/profile'} className="flex items-center gap-2 rounded-full border border-slate-200 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:text-indigo-700">
                  <span className="grid size-8 place-items-center rounded-full bg-indigo-100 font-bold text-indigo-700">{user.fullname?.charAt(0)?.toUpperCase() || 'U'}</span>
                  {user.fullname?.split(' ')[0] || 'Account'}
                </Link>
                <button onClick={handleSignOut} className="text-sm font-semibold text-slate-500 transition hover:text-slate-900">Sign out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-full px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">Log in</Link>
                <Link to="/signup" className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-200 transition hover:-translate-y-0.5 hover:bg-indigo-700">Get started</Link>
              </>
            )}
          </div>

          <button type="button" className="grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-700 md:hidden" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-slate-100 bg-white px-5 py-4 shadow-xl md:hidden">
            <nav className="mx-auto flex max-w-7xl flex-col gap-2" aria-label="Mobile navigation">
              <NavLink to="/jobs" className={linkClass} onClick={closeMenu}>Find jobs</NavLink>
              <a href="/#how-it-works" className={linkClass({ isActive: false })} onClick={closeMenu}>How it works</a>
              {user ? (
                <>
                  <NavLink to={user.role === 'recruiter' ? '/admin/jobs' : '/profile'} className={linkClass} onClick={closeMenu}>{user.role === 'recruiter' ? 'Employer dashboard' : 'My profile'}</NavLink>
                  <button onClick={handleSignOut} className="rounded-full px-4 py-2 text-left text-sm font-semibold text-rose-600">Sign out</button>
                </>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <Link to="/login" onClick={closeMenu} className="rounded-full border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700">Log in</Link>
                  <Link to="/signup" onClick={closeMenu} className="rounded-full bg-indigo-600 px-4 py-2.5 text-center text-sm font-semibold text-white">Sign up</Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>
      {logoutError && <p role="alert" className="bg-rose-50 px-5 py-3 text-center text-sm text-rose-700">{logoutError}</p>}
    </>
  )
}
