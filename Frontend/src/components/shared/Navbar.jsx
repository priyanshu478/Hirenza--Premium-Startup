import { useEffect, useRef, useState } from 'react'
import { ChevronDown, LogOut, Menu, Settings, UserRound, X } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import HirenzaLogo from './HirenzaLogo.jsx'

const linkClass = ({ isActive }) =>
  `rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
    isActive
      ? 'bg-orange-50 text-indigo-800'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
  }`

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [confirmSignOut, setConfirmSignOut] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  const accountRef = useRef(null)
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const isStudent = user?.role === 'student'
  const isRecruiter = user?.role === 'recruiter'
  const isGuest = !user

  const accountPath = isRecruiter ? '/admin/jobs' : '/candidate-profile'
  const accountLabel = isRecruiter ? 'Employer dashboard' : 'My profile'

  useEffect(() => {
    if (!accountOpen) return undefined

    const closeOnOutsideClick = (event) => {
      if (!accountRef.current?.contains(event.target)) {
        setAccountOpen(false)
      }
    }

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setAccountOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)

    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [accountOpen])

  const closeMenu = () => {
    setMenuOpen(false)
    setAccountOpen(false)
  }

  const requestSignOut = () => {
    setLogoutError('')
    closeMenu()
    setConfirmSignOut(true)
  }

  const handleSignOut = async () => {
    setLogoutError('')
    setSigningOut(true)

    try {
      await signOut()
      setConfirmSignOut(false)
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(error.message || 'Unable to sign out.')
    } finally {
      setSigningOut(false)
    }
  }

  const accountMenu = (
    <div ref={accountRef} className="relative">
      <button
        type="button"
        aria-label="Open account menu"
        aria-expanded={accountOpen}
        aria-controls="account-actions"
        onClick={() => setAccountOpen((open) => !open)}
        className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-slate-50"
      >
        <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-indigo-100 font-bold text-indigo-700">
          {user?.profile?.profilePhoto ? (
            <img
              src={user.profile.profilePhoto}
              alt=""
              className="size-full object-cover"
            />
          ) : (
            user?.fullname?.charAt(0)?.toUpperCase() || 'U'
          )}
        </span>

        <span className="max-w-28 truncate">
          {user?.fullname?.split(' ')[0] || 'Account'}
        </span>

        <ChevronDown
          size={15}
          className={`text-slate-400 transition ${
            accountOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {accountOpen && (
        <div
          id="account-actions"
          aria-label="Account actions"
          className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10"
        >
          <div className="border-b border-slate-100 px-3 py-3">
            <p className="truncate text-sm font-bold text-slate-900">
              {user?.fullname || 'Your account'}
            </p>
            <p className="mt-1 truncate text-xs text-slate-500">
              {user?.email}
            </p>
          </div>

          {isStudent ? (
            <>
              <Link
                to="/candidate-profile"
                onClick={closeMenu}
                className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-indigo-700"
              >
                <UserRound size={17} />
                My profile
              </Link>

              <Link
                to="/candidate-profile?settings=1"
                onClick={closeMenu}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-indigo-700"
              >
                <Settings size={17} />
                Profile settings
              </Link>
            </>
          ) : (
            <Link
              to={accountPath}
              onClick={closeMenu}
              className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-indigo-700"
            >
              <UserRound size={17} />
              {accountLabel}
            </Link>
          )}

          <button
            type="button"
            onClick={requestSignOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      )}
    </div>
  )

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">
          <HirenzaLogo onClick={closeMenu} />

          {/* Desktop navigation */}
          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Main navigation"
          >
            <NavLink to="/" end className={linkClass}>
              Home
            </NavLink>

            {/* Find Jobs is only for students and guests */}
            {(isStudent || isGuest) && (
              <NavLink to="/jobs" className={linkClass}>
                Find jobs
              </NavLink>
            )}

            <NavLink to="/how-it-works" end className={linkClass}>
              How it works
            </NavLink>

            {isStudent && (
              <>
                <NavLink to="/profile" end className={linkClass}>
                  Dashboard
                </NavLink>

                <NavLink to="/applications" className={linkClass}>
                  My applications
                </NavLink>
              </>
            )}

            {isRecruiter && (
              <NavLink to="/admin/jobs" className={linkClass}>
                Employer dashboard
              </NavLink>
            )}
          </nav>

          {/* Desktop account */}
          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              accountMenu
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Log in
                </Link>

                <Link
                  to="/signup"
                  className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  Get started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile navigation */}
        {menuOpen && (
          <div className="border-t border-slate-100 bg-white px-5 py-4 shadow-xl md:hidden">
            <nav
              className="mx-auto flex max-w-7xl flex-col gap-2"
              aria-label="Mobile navigation"
            >
              <NavLink
                to="/"
                end
                className={linkClass}
                onClick={closeMenu}
              >
                Home
              </NavLink>

              {/* Find Jobs is only for students and guests */}
              {(isStudent || isGuest) && (
                <NavLink
                  to="/jobs"
                  className={linkClass}
                  onClick={closeMenu}
                >
                  Find jobs
                </NavLink>
              )}

              <NavLink
                to="/how-it-works"
                end
                className={linkClass}
                onClick={closeMenu}
              >
                How it works
              </NavLink>

              {isStudent && (
                <>
                  <NavLink
                    to="/profile"
                    end
                    className={linkClass}
                    onClick={closeMenu}
                  >
                    Dashboard
                  </NavLink>

                  <NavLink
                    to="/applications"
                    className={linkClass}
                    onClick={closeMenu}
                  >
                    My applications
                  </NavLink>
                </>
              )}

              {user ? (
                <>
                  {isStudent ? (
                    <>
                      <NavLink
                        to="/candidate-profile"
                        className={linkClass}
                        onClick={closeMenu}
                      >
                        My profile
                      </NavLink>

                      <Link
                        to="/candidate-profile?settings=1"
                        className={linkClass({ isActive: false })}
                        onClick={closeMenu}
                      >
                        Profile settings
                      </Link>
                    </>
                  ) : (
                    <NavLink
                      to={accountPath}
                      className={linkClass}
                      onClick={closeMenu}
                    >
                      {accountLabel}
                    </NavLink>
                  )}

                  <button
                    type="button"
                    onClick={requestSignOut}
                    className="flex items-center gap-3 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-left text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                  >
                    <LogOut size={17} />
                    Sign out
                  </button>
                </>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="rounded-full border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700"
                  >
                    Log in
                  </Link>

                  <Link
                    to="/signup"
                    onClick={closeMenu}
                    className="rounded-full bg-indigo-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      {logoutError && (
        <p
          role="alert"
          className="bg-rose-50 px-5 py-3 text-center text-sm text-rose-700"
        >
          {logoutError}
        </p>
      )}

      <ConfirmDialog
        open={confirmSignOut}
        title="Sign out of Hirenza?"
        description="You’ll need to sign in again to access your account."
        confirmLabel="Sign out"
        pendingLabel="Signing out…"
        pending={signingOut}
        variant="neutral"
        icon={LogOut}
        onConfirm={handleSignOut}
        onCancel={() => setConfirmSignOut(false)}
      />
    </>
  )
}
