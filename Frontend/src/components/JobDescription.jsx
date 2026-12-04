import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Briefcase, CheckCircle2, DollarSign, MapPin } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { apiRequest } from '../lib/api.js'
import { EmptyState, PageContainer, StatusMessage } from './shared/Page.jsx'

export default function JobDescription() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [job, setJob] = useState(null)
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
  return (
    <PageContainer>
      <Link to="/jobs" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600">← All jobs</Link>
      <div className="grid gap-7 lg:grid-cols-[1fr_320px]">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-9">
          <div className="flex items-start gap-4"><span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-indigo-50 text-xl font-bold text-indigo-700">{job.company?.logo ? <img src={job.company.logo} alt="" className="size-full object-cover" /> : company.charAt(0)}</span><div><p className="font-semibold text-slate-500">{company}</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{job.title}</h1><p className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500"><span className="inline-flex items-center gap-1"><MapPin size={15} />{job.location}</span><span className="inline-flex items-center gap-1 capitalize"><Briefcase size={15} />{job.jobType}</span></p></div></div>
          <div className="my-8 flex flex-wrap gap-2 border-y border-slate-100 py-5"><span className="rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-semibold capitalize text-indigo-700">{job.jobType}</span><span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-600">{job.position} open position(s)</span></div>
          <h2 className="text-xl font-bold text-slate-950">About the role</h2><p className="mt-3 whitespace-pre-line leading-7 text-slate-600">{job.description}</p>
          {job.requirements?.length > 0 && <><h2 className="mt-8 text-xl font-bold text-slate-950">What you’ll bring</h2><ul className="mt-4 space-y-3">{job.requirements.map((requirement, index) => <li key={`${requirement}-${index}`} className="flex gap-3 text-slate-600"><CheckCircle2 size={19} className="mt-0.5 shrink-0 text-emerald-600" />{requirement}</li>)}</ul></>}
        </article>
        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6"><p className="text-sm font-semibold text-slate-500">A role with room to grow</p><h2 className="mt-2 text-xl font-bold text-slate-950">{job.title}</h2>{Number(job.salary) > 0 && <p className="mt-4 flex items-center gap-1 text-2xl font-bold text-slate-950"><DollarSign size={19} />₹{Number(job.salary).toLocaleString('en-IN')}<span className="text-sm font-medium text-slate-400">/ year</span></p>}<button onClick={apply} disabled={applying} className="mt-6 w-full rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:opacity-60">{applying ? 'Applying…' : 'Apply for this role'}</button><div className="mt-3"><StatusMessage error={messageError}>{message}</StatusMessage></div><p className="mt-4 text-center text-xs leading-5 text-slate-400">Your application is shared securely with the hiring team.</p></aside>
      </div>
    </PageContainer>
  )
}
