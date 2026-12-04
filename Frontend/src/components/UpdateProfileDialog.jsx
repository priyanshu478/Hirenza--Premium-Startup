import { useEffect, useState } from 'react'
import { apiRequest } from '../lib/api.js'

export default function UpdateProfileDialog({ open, onClose, user, onUpdated }) {
  const [form, setForm] = useState({ fullname: '', email: '', phoneNumber: '', bio: '', skills: '' })
  const [profilePhoto, setProfilePhoto] = useState(null)
  const [resume, setResume] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setForm({
      fullname: user?.fullname || '',
      email: user?.email || '',
      phoneNumber: user?.phoneNumber || '',
      bio: user?.profile?.bio || '',
      skills: (user?.profile?.skills || []).join(', '),
    })
    setProfilePhoto(null)
    setResume(null)
    setError('')
  }, [open, user])

  if (!open) return null

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    let updatedUser
    try {
      const data = await apiRequest('/user/profile/update', { method: 'POST', body: form })
      if (!data.user) throw new Error('The server did not return your updated profile.')
      updatedUser = data.user
      if (profilePhoto) {
        const uploaded = await apiRequest('/user/profile/photo', {
          method: 'POST',
          body: profilePhoto,
          headers: { 'Content-Type': 'application/octet-stream' },
        })
        updatedUser = uploaded.user
      }
      if (resume) {
        const uploaded = await apiRequest('/user/profile/resume', {
          method: 'POST',
          body: resume,
          headers: {
            'Content-Type': 'application/octet-stream',
            'X-File-Name': encodeURIComponent(resume.name),
          },
        })
        updatedUser = uploaded.user
      }
      onUpdated(updatedUser)
      onClose()
    } catch (requestError) {
      if (updatedUser) onUpdated(updatedUser)
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  const selectFile = (event, setFile, maxBytes, label) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > maxBytes) {
      setError(`${label} must be ${Math.round(maxBytes / (1024 * 1024))} MB or smaller.`)
      setFile(null)
      event.target.value = ''
      return
    }
    setError('')
    setFile(file)
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="profile-dialog-title" className="my-auto w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Your details</p><h2 id="profile-dialog-title" className="mt-1 text-2xl font-bold text-slate-950">Update profile</h2></div><button type="button" aria-label="Close dialog" onClick={onClose} className="rounded-full px-3 py-1 text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-900">×</button></div>
        {error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
        <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">Full name<input required name="fullname" value={form.fullname} onChange={(event) => setForm({ ...form, fullname: event.target.value })} className="form-control" /></label>
          <label className="block text-sm font-semibold text-slate-700">Email<input required type="email" name="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="form-control" /></label>
          <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">Phone number<input required name="phoneNumber" value={form.phoneNumber} onChange={(event) => setForm({ ...form, phoneNumber: event.target.value })} className="form-control" /></label>
          <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">About you<textarea name="bio" rows="3" value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} placeholder="A short introduction" className="form-control" /></label>
          <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">Skills <span className="font-normal text-slate-400">(separate with commas)</span><input name="skills" value={form.skills} onChange={(event) => setForm({ ...form, skills: event.target.value })} placeholder="React, Product design, Communication" className="form-control" /></label>
          <label className="block text-sm font-semibold text-slate-700">Profile photo <span className="font-normal text-slate-400">(JPG, PNG, WEBP; max 5 MB)</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => selectFile(event, setProfilePhoto, 5 * 1024 * 1024, 'Profile photo')} className="form-control file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-bold file:text-indigo-700" />{profilePhoto && <span className="mt-1 block truncate text-xs text-slate-500">{profilePhoto.name}</span>}</label>
          <label className="block text-sm font-semibold text-slate-700">Resume <span className="font-normal text-slate-400">(PDF; max 10 MB)</span><input type="file" accept="application/pdf,.pdf" onChange={(event) => selectFile(event, setResume, 10 * 1024 * 1024, 'Resume')} className="form-control file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-bold file:text-indigo-700" />{resume && <span className="mt-1 block truncate text-xs text-slate-500">{resume.name}</span>}</label>
          <div className="mt-2 flex justify-end gap-3 sm:col-span-2"><button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button><button disabled={loading} className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-60">{loading ? 'Saving…' : 'Save changes'}</button></div>
        </form>
      </section>
    </div>
  )
}
