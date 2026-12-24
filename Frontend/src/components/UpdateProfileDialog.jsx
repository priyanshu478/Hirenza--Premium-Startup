import { useEffect, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { apiRequest } from '../lib/api.js'

export default function UpdateProfileDialog({ open, onClose, user, onUpdated }) {
  // const [form, setForm] = useState({ fullname: '', email: '', phoneNumber: '', bio: '', skills: '' })
  const [form, setForm] = useState({
  fullname: '',
  email: '',
  phoneNumber: '',
  bio: '',
  skills: '',
  degree: '',
  branch: '',
  graduationYear: '',
  experienceYears: '0',
  location: '',
  jobType: 'full-time',
  minSalary: '0'
})
  const [profilePhoto, setProfilePhoto] = useState(null)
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

      degree: user?.profile?.education?.degree || '',
      branch: user?.profile?.education?.branch || '',
      graduationYear:
        user?.profile?.education?.graduationYear || '',

      experienceYears:
        String(user?.profile?.experienceYears ?? 0),

      location: user?.profile?.location || '',

      jobType:
        user?.profile?.preferences?.jobType || 'full-time',

      minSalary:
        String(user?.profile?.preferences?.minSalary ?? 0)
    })
    setProfilePhoto(null)
    setError('')
  }, [open, user])

  if (!open) return null

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    let updatedUser
    try {
      // const data = await apiRequest('/user/profile/update', { method: 'POST', body: form })
      const payload = {
        fullname: form.fullname,
        email: form.email,
        phoneNumber: form.phoneNumber,
        bio: form.bio,
        skills: form.skills,

        education: {
          degree: form.degree,
          branch: form.branch,
          graduationYear: form.graduationYear
            ? Number(form.graduationYear)
            : null
        },

        experienceYears: Number(form.experienceYears),
        location: form.location,

        preferences: {
          jobType: form.jobType,
          minSalary: Number(form.minSalary)
        }
      }

      const data = await apiRequest('/user/profile/update', {
        method: 'POST',
        body: payload
      })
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
    <div className="fixed inset-0 z-50 flex justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm sm:items-center" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="profile-dialog-title" className="my-4 w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-950/20 sm:my-8 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Your details</p><h2 id="profile-dialog-title" className="mt-1 text-2xl font-bold text-slate-950">Update profile</h2><p className="mt-1 text-sm text-slate-500">Keep your candidate profile current for hiring teams.</p></div>
          <button type="button" aria-label="Close dialog" onClick={onClose} className="grid size-10 shrink-0 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"><X size={19} /></button>
        </div>
        {error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
        <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">Full name<input required name="fullname" value={form.fullname} onChange={(event) => setForm({ ...form, fullname: event.target.value })} className="form-control" /></label>
          <label className="block text-sm font-semibold text-slate-700">Verified email<input type="email" name="email" value={form.email} readOnly aria-describedby="profile-email-help" className="form-control cursor-not-allowed bg-slate-50 text-slate-500" /><span id="profile-email-help" className="mt-1 block text-xs font-normal text-slate-500">Changing your email requires a new verification flow.</span></label>
          <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">Phone number<input required name="phoneNumber" value={form.phoneNumber} onChange={(event) => setForm({ ...form, phoneNumber: event.target.value })} className="form-control" /></label>
          <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">About you<textarea name="bio" rows="3" value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} placeholder="A short introduction" className="form-control" /></label>
          
          {/* Skills */}
          <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">
            Skills
            <span className="font-normal text-slate-400">
              (separate with commas)
            </span>
            <input
              name="skills"
              value={form.skills}
              onChange={(event) =>
                setForm({ ...form, skills: event.target.value })
              }
              placeholder="React, Product design, Communication"
              className="form-control"
            />
          </label>

          {/* Education */}
          <div className="sm:col-span-2">
            <h3 className="text-base font-bold text-slate-900">
              Education
            </h3>
          </div>

          <label className="block text-sm font-semibold text-slate-700">
            Degree
            <input
              name="degree"
              value={form.degree}
              onChange={(e) =>
                setForm({ ...form, degree: e.target.value })
              }
              placeholder="B.Tech"
              className="form-control"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Branch / Specialization
            <input
              name="branch"
              value={form.branch}
              onChange={(e) =>
                setForm({ ...form, branch: e.target.value })
              }
              placeholder="Computer Science and Engineering"
              className="form-control"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Graduation year
            <input
              type="number"
              min="1950"
              max="2100"
              name="graduationYear"
              value={form.graduationYear}
              onChange={(e) =>
                setForm({ ...form, graduationYear: e.target.value })
              }
              placeholder="2027"
              className="form-control"
            />
          </label>

          {/* Experience */}
          <div className="sm:col-span-2">
            <h3 className="text-base font-bold text-slate-900">
              Experience
            </h3>
          </div>

          <label className="block text-sm font-semibold text-slate-700">
            Total experience (years)
            <input
              type="number"
              min="0"
              max="60"
              step="0.5"
              name="experienceYears"
              value={form.experienceYears}
              onChange={(e) =>
                setForm({ ...form, experienceYears: e.target.value })
              }
              className="form-control"
            />
            <span className="mt-1 block text-xs font-normal text-slate-500">
              Freshers can enter 0.
            </span>
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Current location
            <input
              name="location"
              value={form.location}
              onChange={(e) =>
                setForm({ ...form, location: e.target.value })
              }
              placeholder="Ranchi, Jharkhand"
              className="form-control"
            />
          </label>

          {/* Job Preferences */}
          <div className="sm:col-span-2">
            <h3 className="text-base font-bold text-slate-900">
              Job preferences
            </h3>
          </div>

          <label className="block text-sm font-semibold text-slate-700">
            Preferred job type
            <select
              name="jobType"
              value={form.jobType}
              onChange={(e) =>
                setForm({ ...form, jobType: e.target.value })
              }
              className="form-control"
            >
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Minimum expected salary
            <input
              type="number"
              min="0"
              name="minSalary"
              value={form.minSalary}
              onChange={(e) =>
                setForm({ ...form, minSalary: e.target.value })
              }
              className="form-control"
            />
            <span className="mt-1 block text-xs font-normal text-slate-500">
              Use the same unit as the salary entered in job listings.
            </span>
          </label>

          <div className="sm:col-span-2">
            <p className="text-sm font-semibold text-slate-700">Profile photo <span className="font-normal text-slate-400">(JPG, PNG, WEBP; max 5 MB)</span></p>
            <label className="mt-2 flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 transition hover:border-indigo-300 hover:bg-orange-50/50 focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-100">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-indigo-700"><ImagePlus size={21} /></span>
              <span className="min-w-0"><span className="block text-sm font-bold text-slate-800">{profilePhoto ? 'Photo selected' : 'Choose a profile photo'}</span><span className="mt-0.5 block truncate text-xs text-slate-500">{profilePhoto?.name || 'Select an image from your device'}</span></span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => selectFile(event, setProfilePhoto, 5 * 1024 * 1024, 'Profile photo')} className="sr-only" />
            </label>
          </div>
          <div className="mt-2 flex flex-col-reverse justify-end gap-3 sm:col-span-2 sm:flex-row"><button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Cancel</button><button disabled={loading} className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">{loading ? 'Saving…' : 'Save changes'}</button></div>
        </form>
      </section>
    </div>
  )
}
