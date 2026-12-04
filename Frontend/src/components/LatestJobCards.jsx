import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Job from './Job.jsx'
import { EmptyState } from './shared/Page.jsx'

export default function LatestJobCards({ jobs, loading, error }) {
  if (loading) return <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-56 animate-pulse rounded-3xl bg-slate-200" />)}</div>
  if (error) return <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-800">{error} {error.toLowerCase().includes('log in') && <Link to="/login" className="font-bold underline">Log in</Link>}</div>
  if (!jobs.length) return <EmptyState title="New opportunities are on their way" copy="Check back soon, or create an account to keep your search moving." action={<Link to="/signup" className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white">Create an account <ArrowRight size={15} /></Link>} />
  return <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{jobs.slice(0, 6).map((job) => <Job key={job._id} job={job} />)}</div>
}
