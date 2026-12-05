import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BriefcaseBusiness,
  ChartNoAxesColumnIncreasing,
  CheckCircle2,
  Clock3,
  XCircle,
} from 'lucide-react'
import { apiRequest } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import AppliedJobTable from './AppliedJobTable.jsx'
import { PageContainer, StatusMessage } from './shared/Page.jsx'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function makeApplicationTrend(applications) {
  const now = new Date()
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: date.toLocaleDateString(undefined, { month: 'short' }),
      count: 0,
    }
  })
  const counts = new Map(months.map((month) => [month.key, 0]))

  applications.forEach((application) => {
    const date = new Date(application.createdAt)
    if (Number.isNaN(date.getTime())) return
    const key = `${date.getFullYear()}-${date.getMonth()}`
    if (counts.has(key)) counts.set(key, counts.get(key) + 1)
  })

  return months.map((month) => ({ ...month, count: counts.get(month.key) }))
}

export default function Profile() {
  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/application/get')
      .then((data) => { if (active) setApplications(data.application || []) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const profile = user?.profile || {}
  const completionFields = [
    { label: 'Full name', complete: Boolean(user?.fullname?.trim()) },
    { label: 'Email address', complete: Boolean(user?.email?.trim()) },
    { label: 'Phone number', complete: Boolean(user?.phoneNumber?.trim()) },
    { label: 'Professional summary', complete: Boolean(profile.bio?.trim()) },
    { label: 'Skills', complete: Boolean(profile.skills?.length) },
    { label: 'Resume', complete: Boolean(profile.resume) },
    { label: 'Profile photo', complete: Boolean(profile.profilePhoto) },
  ]
  const completedFields = completionFields.filter(({ complete }) => complete).length
  const completion = Math.round((completedFields / completionFields.length) * 100)

  const statusCounts = useMemo(() => applications.reduce((counts, application) => {
    const status = (application.status || 'pending').toLowerCase()
    if (Object.hasOwn(counts, status)) counts[status] += 1
    counts.total += 1
    return counts
  }, { total: 0, pending: 0, accepted: 0, rejected: 0 }), [applications])

  const applicationTrend = useMemo(() => makeApplicationTrend(applications), [applications])
  const maxMonthlyApplications = Math.max(...applicationTrend.map(({ count }) => count), 1)
  const statCards = [
    { label: 'Total applications', value: statusCounts.total, note: 'Applications sent to hiring teams', icon: BriefcaseBusiness, tone: 'bg-orange-50 text-indigo-700' },
    { label: 'In review', value: statusCounts.pending, note: 'Awaiting a hiring decision', icon: Clock3, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Accepted', value: statusCounts.accepted, note: 'Positive responses received', icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
    { label: 'Declined', value: statusCounts.rejected, note: 'Applications now closed', icon: XCircle, tone: 'bg-rose-50 text-rose-700' },
  ]

  return (
    <PageContainer className="space-y-9">
      <section className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.03]">
        <div className="grid lg:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.75fr)]">
          <div className="relative overflow-hidden bg-slate-950 px-6 py-8 text-white sm:px-9 sm:py-10">
            <span aria-hidden="true" className="absolute -right-20 -top-32 size-72 rounded-full border border-white/[0.07]" />
            <span aria-hidden="true" className="absolute -right-4 -top-16 size-44 rounded-full border border-white/[0.07]" />
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-200">Candidate dashboard</p>
              <h1 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
                {getGreeting()}, {user?.fullname?.trim().split(/\s+/)[0] || 'there'}.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                Welcome to your career space. Keep your search moving and stay close to every application update.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/jobs" className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-500">
                  Explore jobs <ArrowRight size={16} />
                </Link>
                <Link to="/candidate-profile" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-5 py-3 text-sm font-bold text-white transition hover:bg-white/[0.12]">
                  View your profile <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>

          <aside aria-label="Profile completeness" className="flex flex-col justify-center border-t border-slate-100 bg-white p-6 sm:p-8 lg:border-l lg:border-t-0">
            <div className="flex items-center gap-5">
              <div
                className="grid size-24 shrink-0 place-items-center rounded-full"
                role="progressbar"
                aria-label="Profile completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={completion}
                style={{ background: `conic-gradient(#f15a38 ${completion}%, #f1f1ee ${completion}% 100%)` }}
              >
                <span className="grid size-[76px] place-items-center rounded-full bg-white text-xl font-bold tracking-tight text-slate-950">{completion}%</span>
              </div>
              <div>
                <p className="text-base font-bold text-slate-950">Profile strength</p>
                <p className="mt-1 text-sm leading-5 text-slate-500">{completedFields} of {completionFields.length} sections complete</p>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2">
              {completionFields.map(({ label, complete }) => (
                <p key={label} className={`flex items-center gap-2 text-xs ${complete ? 'text-slate-600' : 'text-slate-400'}`}>
                  <span className={`size-1.5 shrink-0 rounded-full ${complete ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                  <span className="truncate">{label}</span>
                </p>
              ))}
            </div>
          </aside>
        </div>
      </section>

      <section aria-label="Application statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, value, note, icon: Icon, tone }) => (
          <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-lg hover:shadow-slate-900/[0.04] sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-600">{label}</p>
                <p className="mt-4 text-4xl font-bold tracking-tight text-slate-950">{loading || error ? '—' : value}</p>
              </div>
              <span className={`grid size-14 shrink-0 place-items-center rounded-2xl ${tone}`}><Icon size={27} strokeWidth={2} /></span>
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-500">{note}</p>
          </article>
        ))}
      </section>

      {error && <StatusMessage error>{error}</StatusMessage>}

      <section aria-label="Application analytics" className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
        <article className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="grid size-11 place-items-center rounded-xl bg-orange-50 text-indigo-700"><ChartNoAxesColumnIncreasing size={23} /></span>
              <h2 className="mt-4 text-lg font-bold text-slate-950">Application activity</h2>
              <p className="mt-1 text-sm text-slate-500">Applications sent in the last six months</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">From your activity</span>
          </div>
          {loading
            ? <div className="mt-8 h-36 animate-pulse rounded-2xl bg-slate-100" />
            : applications.length
              ? (
                <div className="mt-8 grid h-40 grid-cols-6 items-end gap-3 sm:gap-5" role="img" aria-label="Applications submitted by month">
                  {applicationTrend.map(({ key, label, count }) => (
                    <div key={key} className="flex h-full flex-col items-center justify-end gap-2">
                      <span className="text-xs font-bold text-slate-600">{count}</span>
                      <div className="flex h-24 w-full items-end rounded-t-lg bg-slate-50">
                        <div
                          className="w-full rounded-t-lg bg-indigo-500 transition-[height] duration-500"
                          style={{ height: `${count ? Math.max((count / maxMonthlyApplications) * 100, 8) : 0}%` }}
                        />
                      </div>
                      <span className="text-[0.7rem] font-medium text-slate-500">{label}</span>
                    </div>
                  ))}
                </div>
              )
              : !error && (
                <div className="mt-7 rounded-2xl bg-slate-50 px-5 py-6">
                  <p className="text-sm font-semibold text-slate-700">Your application activity will show here.</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">Once you apply to a role, this chart will summarize your applications by month.</p>
                </div>
              )}
        </article>

        <article className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
          <p className="text-sm font-semibold text-slate-500">Your pipeline</p>
          <h2 className="mt-1 text-lg font-bold text-slate-950">Application status</h2>
          <p className="mt-1 text-sm text-slate-500">A live view of recruiter decisions.</p>
          <div className="mt-6 space-y-5">
            {[
              { label: 'In review', count: statusCounts.pending, tone: 'bg-amber-500' },
              { label: 'Accepted', count: statusCounts.accepted, tone: 'bg-emerald-500' },
              { label: 'Declined', count: statusCounts.rejected, tone: 'bg-rose-500' },
            ].map(({ label, count, tone }) => {
              const percent = statusCounts.total ? Math.round((count / statusCounts.total) * 100) : 0
              return (
                <div key={label}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-700">{label}</span>
                    <span className="text-slate-500">{loading || error ? '—' : count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${tone} transition-[width] duration-500`} style={{ width: loading || error ? '0%' : `${percent}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
          <Link to="/applications" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-indigo-700 transition hover:text-indigo-900">
            View all applications <ArrowRight size={16} />
          </Link>
        </article>
      </section>

      <section id="applications" aria-labelledby="applications-title" className="scroll-mt-24">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-700">Your job search</p>
            <h2 id="applications-title" className="mt-1 text-2xl font-bold tracking-tight text-slate-950">Recent applications</h2>
            <p className="mt-1 text-sm text-slate-500">Stay on top of your latest opportunities.</p>
          </div>
          <Link to="/applications" className="inline-flex items-center gap-2 text-sm font-bold text-indigo-700 transition hover:text-indigo-900">
            View all applications <ArrowRight size={16} />
          </Link>
        </div>
        {loading
          ? <div className="h-40 animate-pulse rounded-3xl border border-slate-200 bg-white" />
          : <AppliedJobTable applications={applications} limit={3} />}
      </section>

    </PageContainer>
  )
}
