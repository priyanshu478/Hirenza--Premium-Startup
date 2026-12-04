import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import CategoryCarousel from './CategoryCarousel.jsx'
import HeroSection from './HeroSection.jsx'
import LatestJobs from './LatestJobs.jsx'

export default function Home() {
  return (
    <>
      <HeroSection />
      <CategoryCarousel />
      <LatestJobs />
      <section id="how-it-works" className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-16">
          <div className="mb-9 max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Made for your next step</p><h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">A job search that feels more human.</h2><p className="mt-3 leading-7 text-slate-600">Less noise. Better opportunities. A clear path from discovery to your next great role.</p></div>
          <div className="grid gap-7 md:grid-cols-3">{[['01', 'Discover', 'Find roles based on the work you want to do and the life you want to build.'], ['02', 'Connect', 'Explore companies and share your application with teams that match your goals.'], ['03', 'Grow', 'Keep track of your applications and move forward with confidence.']].map(([number, title, copy]) => <div key={number} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-sm font-extrabold text-indigo-700">{number}</span><div><h3 className="font-bold text-slate-950">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{copy}</p></div></div>)}</div>
          <div className="mt-10 flex flex-col gap-5 rounded-[2rem] bg-indigo-600 px-7 py-9 text-white sm:flex-row sm:items-center sm:justify-between sm:px-10"><div><p className="text-sm font-semibold text-indigo-100">Hiring great people?</p><h3 className="mt-2 text-2xl font-bold">Meet your next teammate on Hirenza.</h3></div><Link to="/signup" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50">Start hiring <ArrowRight size={16} /></Link></div>
          <p className="mt-5 flex items-center gap-2 text-sm text-slate-500"><CheckCircle2 size={16} className="text-emerald-600" />A welcoming space for candidates and hiring teams.</p>
        </div>
      </section>
    </>
  )
}
