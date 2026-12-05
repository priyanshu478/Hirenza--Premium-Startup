import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { apiRequest } from '../../lib/api.js'
import AdminJobsTable from './AdminJobsTable.jsx'
import { PageContainer, StatusMessage } from '../shared/Page.jsx'

export default function AdminJobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const totalOpenings = jobs.reduce((total, job) => total + (Number(job.position) || 0), 0)
  const totalApplicants = jobs.reduce((total, job) => total + (job.applications?.length || 0), 0)

  useEffect(() => {
    let active = true
    apiRequest('/job/getadminjobs')
      .then((data) => { if (active) setJobs(data.jobs || []) })
      .catch((requestError) => {
        if (!active) return
        if (requestError.status === 404 && requestError.message.toLowerCase().includes('jobs not found')) {
          setJobs([])
          return
        }
        setError(requestError.message)
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return <PageContainer><div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Recruiter dashboard</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Your hiring workspace</h1><p className="mt-2 text-slate-600">Review your job posts and meet the people who could join your team.</p></div><Link to="/admin/jobs/create" className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"><Plus size={17} /> Post a job</Link></div>
    {!loading && !error && <section className="mb-7 grid gap-3 sm:grid-cols-3">
      {[['Roles posted', jobs.length, 'Across your companies'], ['Open positions', totalOpenings, 'As listed in your job posts'], ['Applications', totalApplicants, 'Across all your roles']].map(([label, value, copy]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm font-semibold text-slate-500">{label}</p><p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{value}</p><p className="mt-1 text-xs text-slate-500">{copy}</p></article>)}
    </section>}
    {error && <div className="mb-5"><StatusMessage error>{error}</StatusMessage></div>}
    {loading ? <div className="space-y-3">{[1, 2, 3].map((item) => <div key={item} className="h-28 animate-pulse rounded-3xl bg-slate-200" />)}</div> : <AdminJobsTable jobs={jobs} />}
  </PageContainer>
}
