import { ArrowUpRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Job({ job }) {
  const company = job.company?.companyName || 'Growing company'
  const salary = Number(job.salary)

  return (
    <Link to={`/description/${job._id}`} className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/5">
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-12 place-items-center overflow-hidden rounded-2xl bg-indigo-50 text-lg font-bold text-indigo-700">{job.company?.logo ? <img src={job.company.logo} alt="" className="size-full object-cover" /> : company.charAt(0).toUpperCase()}</span>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-600">{job.jobType}</span>
      </div>
      <p className="mt-5 text-sm font-medium text-slate-500">{company}</p>
      <h2 className="mt-1 text-lg font-bold leading-snug text-slate-950 group-hover:text-indigo-700">{job.title}</h2>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500">
        <span className="inline-flex items-center gap-1.5"><MapPin size={15} />{job.location}</span>
        {salary > 0 && <span>₹{salary.toLocaleString('en-IN')} / month</span>}
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-5 mt-6">
        <span className="text-xs font-medium text-slate-400">Explore this role</span>
        <span className="grid size-9 place-items-center rounded-full bg-slate-100 text-slate-600 transition group-hover:bg-indigo-600 group-hover:text-white"><ArrowUpRight size={17} /></span>
      </div>
    </Link>
  )
}
