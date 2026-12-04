import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { apiRequest } from '../lib/api.js'
import LatestJobCards from './LatestJobCards.jsx'

export default function LatestJobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/job/get')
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

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-16">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Fresh opportunities</p><h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Latest roles</h2><p className="mt-3 text-slate-600">Find a role that fits your skills, values, and next ambition.</p></div>
          <Link to="/jobs" className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800">Browse all jobs <ArrowRight size={16} /></Link>
        </div>
        <LatestJobCards jobs={jobs} loading={loading} error={error} />
      </div>
    </section>
  )
}
