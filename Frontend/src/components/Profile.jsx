import { useEffect, useState } from 'react'
import { BriefcaseBusiness, Mail, MapPin, Pencil, Phone, Sparkles } from 'lucide-react'
import { apiRequest } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import AppliedJobTable from './AppliedJobTable.jsx'
import UpdateProfileDialog from './UpdateProfileDialog.jsx'
import { PageContainer, StatusMessage } from './shared/Page.jsx'

export default function Profile() {
  const { user, signIn } = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    let active = true
    apiRequest('/application/get')
      .then((data) => { if (active) setApplications(data.application || []) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const updated = (nextUser) => signIn(nextUser)

  return (
    <PageContainer>
      <div className="mb-9"><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Your account</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Your profile</h1><p className="mt-2 text-slate-600">Keep your information up to date and follow your applications.</p></div>
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <div className="h-28 bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-500" />
        <div className="px-5 pb-7 sm:px-8">
          <div className="-mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4"><div className="grid size-20 place-items-center overflow-hidden rounded-3xl border-4 border-white bg-indigo-100 text-3xl font-extrabold text-indigo-700">{user?.profile?.profilePhoto ? <img src={user.profile.profilePhoto} alt={`${user.fullname}'s profile`} className="size-full object-cover" /> : user?.fullname?.charAt(0)?.toUpperCase() || 'U'}</div><div className="pb-1"><h2 className="text-2xl font-bold text-slate-950">{user?.fullname || 'Your name'}</h2><p className="text-sm font-medium capitalize text-slate-500">{user?.role === 'student' ? 'Job seeker' : user?.role}</p></div></div>
            <button onClick={() => setDialogOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-indigo-200 hover:text-indigo-700"><Pencil size={15} /> Edit profile</button>
          </div>
          <div className="mt-7 grid gap-3 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <p className="flex min-w-0 items-center gap-2 text-sm text-slate-600"><Mail size={16} className="shrink-0 text-indigo-600" /><span className="truncate">{user?.email}</span></p>
            <p className="flex items-center gap-2 text-sm text-slate-600"><Phone size={16} className="shrink-0 text-indigo-600" />{user?.phoneNumber}</p>
            {user?.profile?.bio && <p className="flex items-center gap-2 text-sm text-slate-600 sm:col-span-2"><MapPin size={16} className="shrink-0 text-indigo-600" />{user.profile.bio}</p>}
          </div>
          {user?.profile?.skills?.length > 0 && <div className="mt-5 flex flex-wrap items-center gap-2"><span className="mr-1 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600"><Sparkles size={15} /> Skills</span>{user.profile.skills.map((skill) => <span key={skill} className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">{skill}</span>)}</div>}
          {user?.profile?.resume && <a href={user.profile.resume} target="_blank" rel="noreferrer" className="mt-5 inline-flex rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-bold text-indigo-700 hover:bg-indigo-50">{user.profile.resumeOriginalName || 'View resume'}</a>}
        </div>
      </section>
      <section className="mt-12"><div className="mb-5 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Keep moving</p><h2 className="mt-1 text-2xl font-bold text-slate-950">Applied jobs</h2></div><span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-bold text-indigo-700"><BriefcaseBusiness size={15} />{applications.length}</span></div>
        {error && <div className="mb-5"><StatusMessage error>{error}</StatusMessage></div>}
        {loading ? <div className="h-48 animate-pulse rounded-3xl bg-slate-200" /> : <AppliedJobTable applications={applications} />}
      </section>
      <UpdateProfileDialog open={dialogOpen} onClose={() => setDialogOpen(false)} user={user} onUpdated={updated} />
    </PageContainer>
  )
}
