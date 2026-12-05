import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Briefcase, CheckCircle2, DollarSign, ExternalLink, MapPin } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { apiRequest } from '../lib/api.js'
import JobCard from './Job.jsx'
import { EmptyState, PageContainer, StatusMessage } from './shared/Page.jsx'

export default function JobDescription() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [job, setJob] = useState(null)
  const [relatedJobs, setRelatedJobs] = useState([])
  const [relatedError, setRelatedError] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [messageError, setMessageError] = useState(false)
  const [applying, setApplying] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setJob(null)
    apiRequest(`/job/get/${id}`)
      .then((data) => { if (active) setJob(data.job) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  useEffect(() => {
    if (!job?._id || !job.jobType) return undefined
    let active = true
    const params = new URLSearchParams({ jobType: job.jobType, limit: '4' })
    setRelatedError('')
    apiRequest(`/job/get?${params.toString()}`)
      .then((data) => {
        if (active) setRelatedJobs((data.jobs || []).filter((item) => item._id !== job._id).slice(0, 3))
      })
      .catch((requestError) => { if (active) setRelatedError(requestError.message) })
    return () => { active = false }
  }, [job?._id, job?.jobType])

  const apply = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/description/${id}` } })
      return
    }
    setApplying(true)
    setMessage('')
    try {
      const data = await apiRequest(`/application/apply/${id}`, { method: 'POST' })
      setMessage(data.message || 'Application submitted.')
      setMessageError(false)
    } catch (requestError) {
      setMessage(requestError.message)
      setMessageError(true)
    } finally {
      setApplying(false)
    }
  }

  if (loading) return <PageContainer><div className="h-80 animate-pulse rounded-3xl bg-slate-200" /></PageContainer>
  if (!job || error) return <PageContainer><EmptyState title="We couldn’t find that role" copy={error || 'This job may have closed or the link may be incorrect.'} action={<Link to="/jobs" className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white">Back to jobs</Link>} /></PageContainer>

  const company = job.company?.companyName || 'Company'
  let companyWebsite = ''
  if (job.company?.website) {
    try {
      const url = new URL(job.company.website.match(/^https?:\/\//i) ? job.company.website : `https://${job.company.website}`)
      if (url.protocol === 'https:' || url.protocol === 'http:') companyWebsite = url.href
    } catch {
      companyWebsite = ''
    }
  }
  return (
    <PageContainer>
      <Link to="/jobs" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600">← All jobs</Link>
      <div className="grid gap-7 lg:grid-cols-[1fr_320px]">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-9">
          <div className="flex items-start gap-4"><span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-indigo-50 text-xl font-bold text-indigo-700">{job.company?.logo ? <img src={job.company.logo} alt="" className="size-full object-cover" /> : company.charAt(0)}</span><div><p className="font-semibold text-slate-500">{company}</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{job.title}</h1><p className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500"><span className="inline-flex items-center gap-1"><MapPin size={15} />{job.location}</span><span className="inline-flex items-center gap-1 capitalize"><Briefcase size={15} />{job.jobType}</span></p></div></div>
          <div className="my-8 flex flex-wrap gap-2 border-y border-slate-100 py-5"><span className="rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-semibold capitalize text-indigo-700">{job.jobType}</span><span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-600">{job.position} open position(s)</span>{Number.isFinite(Number(job.experienceLevel)) && <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-600">{job.experienceLevel} years experience</span>}</div>
          <h2 className="text-xl font-bold text-slate-950">About the role</h2><p className="mt-3 whitespace-pre-line leading-7 text-slate-600">{job.description}</p>
          {job.requirements?.length > 0 && <><h2 className="mt-8 text-xl font-bold text-slate-950">What you’ll bring</h2><ul className="mt-4 space-y-3">{job.requirements.map((requirement, index) => <li key={`${requirement}-${index}`} className="flex gap-3 text-slate-600"><CheckCircle2 size={19} className="mt-0.5 shrink-0 text-emerald-600" />{requirement}</li>)}</ul></>}
          {job.company?.description && <div className="mt-9 border-t border-slate-100 pt-7"><h2 className="text-xl font-bold text-slate-950">About {company}</h2><p className="mt-3 whitespace-pre-line leading-7 text-slate-600">{job.company.description}</p>{companyWebsite && <a href={companyWebsite} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800">Visit company website <ExternalLink size={15} /></a>}</div>}
        </article>
        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 lg:sticky lg:top-24"><p className="text-sm font-semibold text-slate-500">Role overview</p><h2 className="mt-2 text-xl font-bold text-slate-950">{job.title}</h2>{Number(job.salary) > 0 && <p className="mt-4 flex items-center gap-1 text-2xl font-bold text-slate-950"><DollarSign size={19} />₹{Number(job.salary).toLocaleString('en-IN')}<span className="text-sm font-medium text-slate-400">/ year</span></p>}<dl className="mt-5 space-y-3 border-t border-slate-100 pt-5 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500">Location</dt><dd className="text-right font-semibold text-slate-800">{job.location}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Employment</dt><dd className="text-right font-semibold capitalize text-slate-800">{job.jobType}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Openings</dt><dd className="text-right font-semibold text-slate-800">{job.position}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Experience</dt><dd className="text-right font-semibold text-slate-800">{job.experienceLevel} years</dd></div></dl><button onClick={apply} disabled={applying} className="mt-6 w-full rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60">{applying ? 'Applying…' : 'Apply for this role'}</button><div className="mt-3"><StatusMessage error={messageError}>{message}</StatusMessage></div><p className="mt-4 text-center text-xs leading-5 text-slate-400">Your application is shared securely with the hiring team.</p></aside>
      </div>
      {relatedError && <div className="mt-8"><StatusMessage error>{relatedError}</StatusMessage></div>}
      {relatedJobs.length > 0 && <section className="mt-12"><div className="mb-5"><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Keep exploring</p><h2 className="mt-2 text-2xl font-bold text-slate-950">More {job.jobType} roles</h2></div><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{relatedJobs.map((relatedJob) => <JobCard key={relatedJob._id} job={relatedJob} />)}</div></section>}
    </PageContainer>
  )
}
