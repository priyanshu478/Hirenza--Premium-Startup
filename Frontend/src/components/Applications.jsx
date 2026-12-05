import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../lib/api.js'
import AppliedJobTable from './AppliedJobTable.jsx'
import { PageContainer, StatusMessage } from './shared/Page.jsx'

export default function Applications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/application/get')
      .then((data) => {
        if (active) setApplications(data.application || [])
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  return (
    <PageContainer>
      <header className="mb-9 flex flex-col gap-6 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-900/[0.02] sm:flex-row sm:items-end sm:justify-between sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">Your job search</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">My Applications</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">Track your applications and stay updated on your career journey.</p>
        </div>
        <Link to="/jobs" className="inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700">
          Explore jobs <ArrowRight size={17} />
        </Link>
      </header>

      <section aria-labelledby="application-list-title">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="application-list-title" className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">Application activity</h2>
            <p className="mt-1 text-sm text-slate-500">Your latest updates from hiring teams.</p>
          </div>
          {!loading && !error && <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-600">{applications.length} {applications.length === 1 ? 'application' : 'applications'}</span>}
        </div>

        {error && <div className="mb-5"><StatusMessage error>{error} {error.toLowerCase().includes('unauthorized') && <Link className="ml-1 font-bold underline" to="/login">Log in to continue.</Link>}</StatusMessage></div>}
        {loading
          ? <div className="space-y-3" aria-label="Loading applications">{[1, 2, 3].map((item) => <div key={item} className="h-28 animate-pulse rounded-2xl bg-slate-200" />)}</div>
          : !error && <AppliedJobTable applications={applications} />}
      </section>
    </PageContainer>
  )
}
