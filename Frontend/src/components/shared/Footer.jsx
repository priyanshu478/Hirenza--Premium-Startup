import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import HirenzaLogo from './HirenzaLogo.jsx'

const footerLinkClass = 'text-sm text-slate-300 transition hover:text-white'

export default function Footer() {
  const { user } = useAuth()
  const isCandidate = user?.role === 'student'
  const isRecruiter = user?.role === 'recruiter'
  const profilePath = isCandidate ? '/candidate-profile' : '/login'
  const applicationsPath = isCandidate ? '/applications' : '/login'
  const employerPath = isRecruiter ? '/admin/jobs' : '/signup'
  const postJobPath = isRecruiter ? '/admin/jobs/create' : '/signup'

  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-x-10 gap-y-9 px-5 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8 lg:py-16">
        <div>
          <HirenzaLogo light />
          <p className="mt-4 max-w-xs text-sm leading-6 text-slate-300">A clearer, more human way to connect good people with meaningful work.</p>
        </div>

        <nav aria-label="For candidates">
          <h2 className="text-sm font-bold text-white">For candidates</h2>
          <div className="mt-4 flex flex-col items-start gap-3">
            <Link to="/jobs" className={footerLinkClass}>Find jobs</Link>
            <Link to={profilePath} className={footerLinkClass}>My profile</Link>
            <Link to={applicationsPath} className={footerLinkClass}>My applications</Link>
          </div>
        </nav>

        <nav aria-label="For employers">
          <h2 className="text-sm font-bold text-white">For employers</h2>
          <div className="mt-4 flex flex-col items-start gap-3">
            <Link to={postJobPath} className={footerLinkClass}>Post a job</Link>
            <Link to={employerPath} className={footerLinkClass}>Employer workspace</Link>
            <Link to="/how-it-works" className={footerLinkClass}>How Hirenza works</Link>
          </div>
        </nav>

        <div>
          <h2 className="text-sm font-bold text-white">Explore Hirenza</h2>
          <p className="mt-4 text-sm leading-6 text-slate-300">Discover opportunities, keep your applications together, and build your candidate profile.</p>
          <Link to={user ? '/jobs' : '/signup'} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-indigo-300 transition hover:text-white">
            {user ? 'Browse opportunities' : 'Get started'} <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>© {new Date().getFullYear()} Hirenza</p>
          <p>Made for meaningful careers.</p>
        </div>
      </div>
    </footer>
  )
}
