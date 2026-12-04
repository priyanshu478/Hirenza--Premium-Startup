import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { apiRequest } from '../lib/api.js'
import FilterCard from './FilterCard.jsx'
import Job from './Job.jsx'
import { EmptyState, PageContainer, StatusMessage } from './shared/Page.jsx'

export default function Jobs() {
  const [params, setParams] = useSearchParams()
  const [jobs, setJobs] = useState([])
  const [query, setQuery] = useState(params.get('search') || '')
  const [location, setLocation] = useState(params.get('location') || '')
  const [jobType, setJobType] = useState('')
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

  const filtered = useMemo(() => jobs.filter((job) => {
    const text = `${job.title} ${job.description} ${job.company?.companyName || ''}`.toLowerCase()
    return (!query || text.includes(query.toLowerCase()))
      && (!location || job.location?.toLowerCase().includes(location.toLowerCase()))
      && (!jobType || job.jobType === jobType)
  }), [jobs, location, query, jobType])

  const search = (event) => {
    event.preventDefault()
    const next = new URLSearchParams()
    if (query.trim()) next.set('search', query.trim())
    if (location.trim()) next.set('location', location.trim())
    setParams(next)
  }

  return (
    <PageContainer>
      <section className="rounded-[2rem] bg-slate-950 px-6 py-10 text-white sm:px-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-300">Find your fit</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Opportunities, meet you.</h1>
        <p className="mt-3 max-w-2xl text-slate-300">Search roles from teams ready for what you bring.</p>
        <form onSubmit={search} className="mt-7 grid gap-2 rounded-2xl bg-white p-2 sm:grid-cols-[1fr_auto]">
          <label className="flex items-center gap-3 px-3 py-2 text-slate-400"><Search size={18} className="text-indigo-600" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Title, skill or company" aria-label="Search jobs" className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" /></label>
          <button className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-500">Search roles</button>
        </form>
      </section>
      <div className="mt-10 grid gap-8 lg:grid-cols-[240px_1fr]">
        <FilterCard jobType={jobType} onJobTypeChange={setJobType} location={location} onLocationChange={setLocation} />
        <section>
          <div className="mb-5"><p className="text-sm font-medium text-slate-500">Your next opportunity</p><h2 className="mt-1 text-2xl font-bold text-slate-950">{loading ? 'Finding roles…' : `${filtered.length} open ${filtered.length === 1 ? 'role' : 'roles'}`}</h2></div>
          {error && <StatusMessage error>{error} {error.toLowerCase().includes('unauthorized') && <Link className="ml-1 font-bold underline" to="/login">Log in to continue.</Link>}</StatusMessage>}
          {loading ? <div className="grid gap-4 md:grid-cols-2">{[1, 2, 3, 4].map((item) => <div key={item} className="h-56 animate-pulse rounded-3xl bg-slate-200" />)}</div>
            : filtered.length ? <div className="grid gap-4 md:grid-cols-2">{filtered.map((job) => <Job key={job._id} job={job} />)}</div>
              : !error && <EmptyState title="No roles match those filters yet" copy="Try a different title or location. New opportunities are added as teams post them." action={<button onClick={() => { setQuery(''); setLocation(''); setJobType(''); setParams({}) }} className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white">Clear filters</button>} />}
        </section>
      </div>
    </PageContainer>
  )
}
