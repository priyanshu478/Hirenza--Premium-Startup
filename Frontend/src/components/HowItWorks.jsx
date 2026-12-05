import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ClipboardList,
  FileText,
  Search,
  UserRound,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const candidateSteps = [
  {
    number: '01',
    icon: UserRound,
    title: 'Set up your profile',
    copy: 'Add your contact details, professional summary, skills, and an optional resume.',
  },
  {
    number: '02',
    icon: Search,
    title: 'Explore open roles',
    copy: 'Search current job listings by keyword and location, then use the available filters.',
  },
  {
    number: '03',
    icon: FileText,
    title: 'Apply and follow along',
    copy: 'Apply from a job page and check your dashboard for pending, accepted, or declined updates.',
  },
]

const employerSteps = [
  {
    number: '01',
    title: 'Create your workspace',
    copy: 'Register as a recruiter and add your company information.',
  },
  {
    number: '02',
    title: 'Publish an opening',
    copy: 'Add the role details candidates need to decide whether it is a good fit.',
  },
  {
    number: '03',
    title: 'Review applicants',
    copy: 'Open applications for your jobs and update each candidate’s application status.',
  },
]

const faqs = [
  {
    question: 'How do I apply for a role?',
    answer: 'Open a job listing and use its application action. Your application will then appear in My applications.',
  },
  {
    question: 'Can I see what happens after I apply?',
    answer: 'Yes. Your candidate dashboard shows the status returned for each application.',
  },
  {
    question: 'How can a company post a job?',
    answer: 'Create an account with the recruiter role, complete the company setup, and use the employer workspace to post a role.',
  },
]

export default function HowItWorks() {
  const { user } = useAuth()
  const candidatePath = user?.role === 'student' ? '/candidate-profile?settings=1' : user?.role === 'recruiter' ? '/jobs' : '/signup'
  const employerPath = user?.role === 'recruiter' ? '/admin/jobs/create' : '/signup'
  const candidateAction = user?.role === 'student'
    ? 'Complete your profile'
    : user?.role === 'recruiter'
      ? 'Browse open jobs'
      : 'Create a candidate account'
  const finalActionPath = user?.role === 'student'
    ? '/applications'
    : user?.role === 'recruiter'
      ? '/admin/jobs'
      : '/signup'
  const finalActionLabel = user?.role === 'student'
    ? 'My applications'
    : user?.role === 'recruiter'
      ? 'Employer workspace'
      : 'Create profile'

  return (
    <>
      <section className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-indigo-100">
              <CheckCircle2 size={16} className="text-indigo-300" /> A clear path for candidates and hiring teams
            </p>
            <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              How Hirenza works<span className="text-indigo-300">.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              Find a role, apply with your profile, and keep up with your application. Hiring teams can publish roles and review applicants from their workspace.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/jobs" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700">
                Explore jobs <ArrowRight size={16} />
              </Link>
              <a href="#candidate-journey" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10">
                See the steps
              </a>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-200">The journey</p>
                <h2 className="mt-2 text-xl font-bold">From search to next step</h2>
              </div>
              <span className="grid size-12 place-items-center rounded-2xl bg-white/10 text-indigo-200"><BriefcaseBusiness size={22} /></span>
            </div>
            <div className="mt-6 space-y-3">
              {candidateSteps.map(({ number, title, copy }) => (
                <div key={number} className="flex gap-4 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-indigo-500/15 text-sm font-extrabold text-indigo-200">{number}</span>
                  <div>
                    <h3 className="text-sm font-bold">{title}</h3>
                    <p className="mt-1 text-xs leading-5 text-slate-300">{copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="candidate-journey" className="scroll-mt-24 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">For candidates</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">A straightforward job search, step by step.</h2>
            <p className="mt-3 leading-7 text-slate-600">Use your profile to introduce yourself, then manage your applications from one place.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {candidateSteps.map(({ number, icon: Icon, title, copy }) => (
              <article key={number} className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold tracking-widest text-indigo-700">{number}</span>
                  <span className="grid size-11 place-items-center rounded-xl bg-white text-indigo-700 shadow-sm"><Icon size={20} /></span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{copy}</p>
              </article>
            ))}
          </div>
          <Link to={candidatePath} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700">
            {candidateAction} <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div>
              <span className="grid size-12 place-items-center rounded-2xl bg-white text-indigo-700 shadow-sm"><Building2 size={22} /></span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">For employers</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">From company profile to candidate review.</h2>
              <p className="mt-3 leading-7 text-slate-600">Manage your company, publish openings, and review applicants with the recruiter tools already in Hirenza.</p>
              <Link to={employerPath} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800">
                {user?.role === 'recruiter' ? 'Post a job' : 'Start hiring'} <ArrowRight size={16} />
              </Link>
            </div>
            <div className="space-y-3">
              {employerSteps.map(({ number, title, copy }) => (
                <article key={number} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-sm font-extrabold text-indigo-700">{number}</span>
                  <div>
                    <h3 className="font-bold text-slate-950">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{copy}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 lg:grid-cols-[0.7fr_1.3fr] lg:px-8 lg:py-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">Good to know</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Frequently asked questions</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">A few quick answers about the current candidate and employer workflows.</p>
          </div>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {faqs.map(({ question, answer }) => (
              <details key={question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600">
                  {question}
                  <span className="text-xl font-normal text-indigo-600 transition group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-12 sm:flex-row sm:items-center sm:justify-between lg:px-8 lg:py-14">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-200">Your next step</p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Ready to explore what’s next?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">Browse current openings or create your Hirenza profile.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/jobs" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700">Explore jobs <ArrowRight size={16} /></Link>
            <Link to={finalActionPath} className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10">
              <ClipboardList size={16} /> {finalActionLabel}
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
