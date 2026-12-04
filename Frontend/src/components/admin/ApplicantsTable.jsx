import { useState } from 'react'
import { Mail, Phone, UserRound } from 'lucide-react'
import { apiRequest } from '../../lib/api.js'
import { EmptyState } from '../shared/Page.jsx'

const statusClass = { pending: 'bg-amber-50 text-amber-700', accepted: 'bg-emerald-50 text-emerald-700', rejected: 'bg-rose-50 text-rose-700' }

export default function ApplicantsTable({ applications, onStatusUpdated }) {
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')

  const updateStatus = async (applicationId, status) => {
    setError('')
    setBusyId(applicationId)
    try {
      await apiRequest(`/application/status/${applicationId}/update`, { method: 'POST', body: { status } })
      onStatusUpdated(applicationId, status)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  if (!applications.length) return <EmptyState icon={UserRound} title="No applications yet" copy="When candidates apply for this role, their details will appear here." />
  return <div className="space-y-4">{error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}{applications.map((application) => {
    const applicant = application.applicant || {}
    const status = (application.status || 'pending').toLowerCase()
    return <article key={application._id} className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6"><div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between"><div className="flex items-start gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-indigo-50 font-bold text-indigo-700">{applicant.fullname?.charAt(0)?.toUpperCase() || <UserRound size={20} />}</span><div><h2 className="text-lg font-bold text-slate-950">{applicant.fullname || 'Applicant'}</h2><div className="mt-2 flex flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:gap-5"><span className="inline-flex items-center gap-2"><Mail size={14} />{applicant.email || 'No email provided'}</span><span className="inline-flex items-center gap-2"><Phone size={14} />{applicant.phoneNumber || 'No phone provided'}</span></div>{applicant.profile?.skills?.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{applicant.profile.skills.map((skill) => <span key={skill} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{skill}</span>)}</div>}</div></div><span className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold capitalize ${statusClass[status] || 'bg-slate-100 text-slate-600'}`}>{status}</span></div><div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-slate-400">Applied {application.createdAt ? new Date(application.createdAt).toLocaleDateString() : 'recently'}</p><div className="flex gap-2"><button onClick={() => updateStatus(application._id, 'rejected')} disabled={busyId === application._id || status === 'rejected'} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50">Decline</button><button onClick={() => updateStatus(application._id, 'accepted')} disabled={busyId === application._id || status === 'accepted'} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50">{busyId === application._id ? 'Saving…' : 'Accept'}</button></div></div></article>
  })}</div>
}
