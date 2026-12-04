import { Link } from 'react-router-dom'
import { EmptyState } from './shared/Page.jsx'

const statusClass = {
  pending: 'bg-amber-50 text-amber-700',
  accepted: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-rose-50 text-rose-700',
}

export default function AppliedJobTable({ applications }) {
  if (!applications.length) return <EmptyState title="Your next role is waiting" copy="You haven’t applied to a role yet. Explore open positions and start your next chapter." action={<Link to="/jobs" className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white">Explore jobs</Link>} />
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <div className="hidden grid-cols-[1.4fr_1fr_.8fr_.8fr] gap-4 border-b border-slate-100 bg-slate-50 px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 md:grid"><span>Position</span><span>Company</span><span>Applied</span><span>Status</span></div>
      <div className="divide-y divide-slate-100">{applications.map((application) => {
        const job = application.job
        if (!job) return null
        const status = (application.status || 'pending').toLowerCase()
        return <div key={application._id} className="grid gap-3 px-5 py-5 md:grid-cols-[1.4fr_1fr_.8fr_.8fr] md:items-center md:gap-4 md:px-6"><div><Link to={`/description/${job._id}`} className="font-bold text-slate-900 hover:text-indigo-600">{job.title}</Link><p className="mt-1 text-sm text-slate-500 md:hidden">{job.company?.companyName || 'Company'}</p></div><span className="hidden text-sm font-medium text-slate-600 md:block">{job.company?.companyName || 'Company'}</span><span className="text-sm text-slate-500">{application.createdAt ? new Date(application.createdAt).toLocaleDateString() : 'Recently'}</span><span className={`w-fit rounded-full px-3 py-1 text-xs font-bold capitalize ${statusClass[status] || 'bg-slate-100 text-slate-600'}`}>{status}</span></div>
      })}</div>
    </div>
  )
}
