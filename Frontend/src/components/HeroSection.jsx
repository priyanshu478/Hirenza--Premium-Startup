import { useState } from 'react'
import { ArrowRight, BriefcaseBusiness, MapPin, Search, UserRoundCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function HeroSection() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const applicationPath = user?.role === 'student' ? '/candidate-profile?settings=1' : user?.role === 'recruiter' ? '/admin/jobs' : '/signup'
  const progressPath = user?.role === 'student' ? '/applications' : user?.role === 'recruiter' ? '/admin/jobs' : '/login'

  const submit = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('search', query.trim())
    if (location.trim()) params.set('location', location.trim())
    navigate(`/jobs?${params.toString()}`)
  }

  return (
    <section className="relative overflow-hidden bg-slate-950 text-white">
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-20 pt-16 lg:grid-cols-[1.2fr_.8fr] lg:items-center lg:px-8 lg:pb-28 lg:pt-24">
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-indigo-100"><BriefcaseBusiness size={16} className="text-indigo-300" />A better way to find your next move</div>
          <h1 className="max-w-3xl text-5xl font-bold leading-[1.05] tracking-[-0.05em] sm:text-6xl lg:text-7xl">Find work that <span className="block text-indigo-300">moves you forward.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">Explore thoughtful opportunities, meet teams that value your work, and make your next career chapter count.</p>
          <form onSubmit={submit} className="mt-9 grid gap-2 rounded-3xl bg-white p-2 shadow-2xl shadow-indigo-950/30 sm:grid-cols-[1fr_1fr_auto]">
            <label className="flex min-w-0 items-center gap-3 rounded-2xl px-4 py-3 text-slate-400"><Search size={19} className="shrink-0 text-indigo-600" /><input aria-label="Job title or keyword" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Job title or keyword" className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" /></label>
            <label className="flex min-w-0 items-center gap-3 rounded-2xl border-slate-100 px-4 py-3 text-slate-400 sm:border-l"><MapPin size={19} className="shrink-0 text-indigo-600" /><input aria-label="City or remote" value={location} onChange={(event) => setLocation(event.target.value)} placeholder="City or remote" className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" /></label>
            <button className="rounded-2xl bg-indigo-600 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-500">Search jobs</button>
          </form>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-slate-400"><span className="mr-1">Popular:</span>{['Product designer', 'Frontend', 'Marketing'].map((term) => <button key={term} onClick={() => navigate(`/jobs?search=${encodeURIComponent(term)}`)} className="rounded-full border border-white/15 px-3 py-1.5 transition hover:border-white/40 hover:text-white">{term}</button>)}</div>
        </div>
        <div className="relative hidden lg:block">
          <div className="rounded-[2rem] border border-white/10 bg-slate-900 p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-800 px-4 py-3.5">
              <div>
                <p className="text-xs font-medium text-slate-300">Your next chapter</p>
                <p className="mt-1 text-base font-bold">Starts with one search.</p>
              </div>
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                <BriefcaseBusiness size={18} />
              </span>
            </div>
            <div className="rounded-[1.5rem] bg-white p-6 text-slate-900">
              <p className="text-sm font-semibold text-indigo-600">A clearer path forward</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight">Make every next step count.</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">Explore real openings, apply with your profile, and follow your application status.</p>
              <div className="mt-6 space-y-3">
                <Link to="/jobs" className="group flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-indigo-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100">
                  <span className="grid size-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><Search size={17} /></span>
                  <span className="text-sm font-semibold">Discover roles that fit</span>
                  <ArrowRight size={16} className="ml-auto text-slate-400 transition group-hover:translate-x-1 group-hover:text-indigo-600" />
                </Link>
                <Link to={applicationPath} className="group flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-indigo-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100">
                  <span className="grid size-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><BriefcaseBusiness size={17} /></span>
                  <span className="text-sm font-semibold">Apply with confidence</span>
                  <ArrowRight size={16} className="ml-auto text-slate-400 transition group-hover:translate-x-1 group-hover:text-indigo-600" />
                </Link>
                <Link to={progressPath} className="group flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-indigo-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100">
                  <span className="grid size-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><UserRoundCheck size={17} /></span>
                  <span className="text-sm font-semibold">Track your progress</span>
                  <ArrowRight size={16} className="ml-auto text-slate-400 transition group-hover:translate-x-1 group-hover:text-indigo-600" />
                </Link>
              </div>
            </div>
            <p className="px-2 pt-4 text-center text-sm font-medium text-slate-300">Good work deserves a good next step.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
