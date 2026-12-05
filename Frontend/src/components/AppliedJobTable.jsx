import { ArrowUpRight, BriefcaseBusiness, Building2, CalendarDays, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

const statusStyles = {
  pending: 'border-slate-200 bg-slate-100 text-slate-700',
  in_review: 'border-amber-200 bg-amber-50 text-amber-800',
  accepted: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  rejected: 'border-rose-200 bg-rose-50 text-rose-800',
}

const statusLabels = {
  pending: 'Pending',
  in_review: 'In review',
  accepted: 'Accepted',
  rejected: 'Declined',
}

export default function AppliedJobTable({ applications = [], limit }) {
  const validApplications = applications.filter((application) => application.job)
  const visibleApplications = typeof limit === 'number'
    ? validApplications.slice(0, limit)
    : validApplications

  if (!applications.length) {
    return (
      <div className="grid min-h-72 place-items-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <div className="max-w-md">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-orange-50 text-indigo-700">
            <BriefcaseBusiness size={29} strokeWidth={1.8} />
          </span>
          <h3 className="mt-5 text-xl font-bold tracking-tight text-slate-950">Your next opportunity is waiting</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">You haven’t applied to any roles yet. Explore open positions and take the next step in your career.</p>
          <Link to="/jobs" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700">
            Explore jobs <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    )
  }

  if (!visibleApplications.length) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-5 py-6 text-sm leading-6 text-slate-600">
        Your previous applications are no longer linked to active job listings.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {visibleApplications.map((application) => {
        const job = application.job
        const company = job.company?.companyName || 'Company'
        const status = (application.status || 'pending').toLowerCase()
        const appliedDate = application.createdAt
          ? new Date(application.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
          : 'Recently'

        return (
          <article
            key={application._id}
            className="group rounded-2xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-lg hover:shadow-slate-900/[0.04] sm:p-6"
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 text-slate-500">
                {job.company?.logo
                  ? <img src={job.company.logo} alt={`${company} logo`} className="size-full object-cover" />
                  : <Building2 size={23} strokeWidth={1.8} aria-label={`${company} logo unavailable`} />}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-slate-950 sm:text-lg">{job.title}</h3>
                    <p className="mt-1 truncate text-sm font-medium text-slate-600">{company}</p>
                  </div>
                  <span className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1.5 text-xs font-bold ${statusStyles[status] || 'border-slate-200 bg-slate-100 text-slate-700'}`}>
                    {statusLabels[status] || 'Pending'}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-500 sm:text-sm">
                  <span className="inline-flex items-center gap-2"><CalendarDays size={15} className="text-slate-400" />Applied {appliedDate}</span>
                  {job.location && <span className="inline-flex items-center gap-2"><MapPin size={15} className="text-slate-400" />{job.location}</span>}
                </div>
              </div>

              <Link
                to={`/description/${job._id}`}
                aria-label={`View details for ${job.title}`}
                className="inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-indigo-200 hover:bg-orange-50 hover:text-indigo-700 sm:ml-2"
              >
                View details <ArrowUpRight size={16} />
              </Link>
            </div>
          </article>
        )
      })}
    </div>
  )
}
