import { ArrowRight, ClipboardList, FileText, Search, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import CategoryCarousel from './CategoryCarousel.jsx'
import HeroSection from './HeroSection.jsx'
import LatestJobs from './LatestJobs.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const benefits = [
  {
    icon: Search,
    title: 'Find relevant opportunities',
    copy: 'Search current openings by role keywords and location, then refine your results.',
  },
  {
    icon: UserRound,
    title: 'Apply with your profile',
    copy: 'Share your skills and professional summary with hiring teams in one place.',
  },
  {
    icon: ClipboardList,
    title: 'Keep applications organized',
    copy: 'Return to your dashboard to review the status of roles you have applied for.',
  },
]

export default function Home() {
  const { user } = useAuth()
  const employerPath = user?.role === 'recruiter' ? '/admin/jobs' : '/signup'
  const careerPath = user?.role === 'student' ? '/candidate-profile?settings=1' : user?.role === 'recruiter' ? '/admin/jobs' : '/signup'
  const careerAction = user?.role === 'recruiter' ? 'Open employer workspace' : 'Complete your profile'

  return (
    <>
      <HeroSection />
      <CategoryCarousel />
      <LatestJobs />
      <section className="bg-indigo-50">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 py-12 sm:flex-row sm:items-center sm:justify-between lg:px-8 lg:py-14">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-indigo-600 shadow-sm"><UserRound size={22} /></span>
            <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">Career growth starts with you</p><h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">Show hiring teams what you bring.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Build your profile, add your resume, and keep your applications together in one place.</p></div>
          </div>
          <Link to={careerPath} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700">{careerAction} <ArrowRight size={16} /></Link>
        </div>
      </section>
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-16">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">Why Hirenza</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">A clearer way to move your search forward.</h2>
              <p className="mt-3 leading-7 text-slate-600">Find roles, present your experience, and keep track of your applications from one workspace.</p>
            </div>
            <Link to="/how-it-works" className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-indigo-700 transition hover:text-indigo-900">
              See how it works <ArrowRight size={16} />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, copy }) => (
              <article key={title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-white hover:shadow-md hover:shadow-slate-900/5">
                <span className="grid size-11 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><Icon size={20} /></span>
                <h3 className="mt-4 font-bold text-slate-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{copy}</p>
              </article>
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-5 rounded-[2rem] bg-slate-950 px-7 py-9 text-white sm:flex-row sm:items-center sm:justify-between sm:px-10">
            <div>
              <p className="text-sm font-semibold text-indigo-200">For hiring teams</p>
              <h3 className="mt-2 text-2xl font-bold">Build your team with the right talent.</h3>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">Create a company profile, post opportunities, and review applications in your employer workspace.</p>
            </div>
            <Link to={employerPath} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700">
              {user?.role === 'recruiter' ? 'Open employer workspace' : 'Start hiring'} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
