import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { apiRequest } from '../lib/api.js'
import LatestJobCards from './LatestJobCards.jsx'

export default function LatestJobs() {
  const [jobs, setJobs] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/job/get')
      .then((data) => {
        if (!active) return
        setJobs(data.jobs || [])
        setTotal(data.pagination?.total ?? data.jobs?.length ?? 0)
      })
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

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-16">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Fresh opportunities</p><h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Latest roles</h2><p className="mt-3 text-slate-600">Find a role that fits your skills, values, and next ambition.</p></div>
          <Link to="/jobs" className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800">Browse all jobs <ArrowRight size={16} /></Link>
        </div>
        <LatestJobCards jobs={jobs} loading={loading} error={error} />
        {!loading && !error && total > 0 && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-5 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-slate-950">{total.toLocaleString()} {total === 1 ? 'role' : 'roles'} currently open</p>
              <p className="mt-1 text-sm text-slate-500">Live opportunities posted by hiring teams on Hirenza.</p>
            </div>
            <div className="mt-4 sm:mt-0">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Companies with open roles</p>
              <div className="flex flex-wrap gap-2 sm:justify-end">
                {[...new Map(jobs.filter((job) => job.company?.companyName).map((job) => [job.company._id, job.company])).values()].slice(0, 4).map((company) => (
                  <span key={company._id} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 text-xs font-semibold text-slate-700">
                    <span className="grid size-7 place-items-center overflow-hidden rounded-full bg-indigo-50 text-indigo-700">{company.logo ? <img src={company.logo} alt="" className="size-full object-cover" /> : company.companyName.charAt(0).toUpperCase()}</span>
                    {company.companyName}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
