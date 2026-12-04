import { useState } from 'react'
import { MapPin, Search, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function HeroSection() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('search', query.trim())
    if (location.trim()) params.set('location', location.trim())
    navigate(`/jobs?${params.toString()}`)
  }

  return (
    <section className="relative overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute -right-32 -top-40 size-[520px] rounded-full bg-indigo-600/30 blur-[110px]" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-20 pt-16 lg:grid-cols-[1.2fr_.8fr] lg:items-center lg:px-8 lg:pb-28 lg:pt-24">
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-indigo-100"><Sparkles size={16} className="text-amber-300" />A better way to find your next move</div>
          <h1 className="max-w-3xl text-5xl font-bold leading-[1.05] tracking-[-0.05em] sm:text-6xl lg:text-7xl">Find work that <span className="block bg-gradient-to-r from-indigo-300 via-sky-200 to-cyan-200 bg-clip-text text-transparent">moves you forward.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">Explore thoughtful opportunities, meet teams that value your work, and make your next career chapter count.</p>
          <form onSubmit={submit} className="mt-9 grid gap-2 rounded-3xl bg-white p-2 shadow-2xl shadow-indigo-950/30 sm:grid-cols-[1fr_1fr_auto]">
            <label className="flex min-w-0 items-center gap-3 rounded-2xl px-4 py-3 text-slate-400"><Search size={19} className="shrink-0 text-indigo-600" /><input aria-label="Job title or keyword" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Job title or keyword" className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" /></label>
            <label className="flex min-w-0 items-center gap-3 rounded-2xl border-slate-100 px-4 py-3 text-slate-400 sm:border-l"><MapPin size={19} className="shrink-0 text-indigo-600" /><input aria-label="City or remote" value={location} onChange={(event) => setLocation(event.target.value)} placeholder="City or remote" className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" /></label>
            <button className="rounded-2xl bg-indigo-600 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-500">Search jobs</button>
          </form>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-slate-400"><span className="mr-1">Popular:</span>{['Product designer', 'Frontend', 'Remote'].map((term) => <button key={term} onClick={() => navigate(`/jobs?search=${encodeURIComponent(term)}`)} className="rounded-full border border-white/15 px-3 py-1.5 transition hover:border-white/40 hover:text-white">{term}</button>)}</div>
        </div>
        <div className="relative hidden lg:block">
          <div className="absolute -left-7 top-12 z-10 rounded-2xl border border-white/10 bg-white/10 p-4 shadow-xl backdrop-blur-xl"><p className="text-xs font-medium text-slate-300">Your next chapter</p><p className="mt-1 text-lg font-bold">Starts with one search.</p></div>
          <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.03] p-5 shadow-2xl">
            <div className="rounded-[1.5rem] bg-white p-6 text-slate-900"><div className="flex items-center justify-between"><div><p className="text-sm font-semibold text-slate-500">A good fit for you</p><h2 className="mt-1 text-xl font-bold">Product Designer</h2></div><span className="grid size-12 place-items-center rounded-2xl bg-violet-100 text-lg font-bold text-violet-700">H</span></div><p className="mt-1 text-sm text-slate-500">Thoughtful teams · Remote friendly</p><div className="mt-5 flex flex-wrap gap-2">{['Product design', 'Figma', 'Flexible'].map((tag) => <span key={tag} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">{tag}</span>)}</div><div className="mt-6 border-t border-slate-100 pt-5 text-sm font-semibold text-slate-600">Good work deserves a good next step.</div></div>
            <div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-2xl font-bold">Find</p><p className="mt-1 text-xs text-slate-300">roles that fit your goals</p></div><div className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-2xl font-bold">Grow</p><p className="mt-1 text-xs text-slate-300">with teams that value you</p></div></div>
          </div>
        </div>
      </div>
    </section>
  )
}
