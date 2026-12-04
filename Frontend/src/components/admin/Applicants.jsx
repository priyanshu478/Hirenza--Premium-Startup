import { useEffect, useState } from 'react'
import { ArrowLeft, MapPin } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { apiRequest } from '../../lib/api.js'
import ApplicantsTable from './ApplicantsTable.jsx'
import { PageContainer, StatusMessage } from '../shared/Page.jsx'

export default function Applicants() {
  const { id } = useParams()
  const [job, setJob] = useState(null)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest(`/application/${id}/applicants`)
      .then((data) => {
        if (active) {
          setJob(data.job)
          setApplications(data.job?.applications || [])
        }
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  const onStatusUpdated = (applicationId, status) => setApplications((current) => current.map((application) => application._id === applicationId ? { ...application, status } : application))

  return <PageContainer><Link to="/admin/jobs" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"><ArrowLeft size={16} /> Back to jobs</Link>
    {error && <div className="mb-5"><StatusMessage error>{error}</StatusMessage></div>}
    {loading ? <div className="h-48 animate-pulse rounded-3xl bg-slate-200" /> : job && <><div className="mb-8 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Candidate pipeline</p><div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><h1 className="text-3xl font-bold tracking-tight text-slate-950">{job.title}</h1><p className="mt-2 flex items-center gap-2 text-sm text-slate-500"><MapPin size={15} />{job.location} · {job.company?.companyName || 'Company'}</p></div><span className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-700">{applications.length} applicant{applications.length === 1 ? '' : 's'}</span></div></div><ApplicantsTable applications={applications} onStatusUpdated={onStatusUpdated} /></>}
  </PageContainer>
}
