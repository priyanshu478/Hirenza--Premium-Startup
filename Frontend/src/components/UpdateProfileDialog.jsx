import { useEffect, useState } from 'react'
import { apiRequest } from '../lib/api.js'

export default function UpdateProfileDialog({ open, onClose, user, onUpdated }) {
  const [form, setForm] = useState({ fullname: '', email: '', phoneNumber: '', bio: '', skills: '' })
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
    setError('')
  }, [open, user])

  if (!open) return null

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await apiRequest('/user/profile/update', { method: 'POST', body: form })
      if (!data.user) throw new Error('The server did not return your updated profile.')
      onUpdated(data.user)
      onClose()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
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
          <div className="mt-2 flex justify-end gap-3 sm:col-span-2"><button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button><button disabled={loading} className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-60">{loading ? 'Saving…' : 'Save changes'}</button></div>
        </form>
      </section>
    </div>
  )
}
