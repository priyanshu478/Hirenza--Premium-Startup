
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BriefcaseBusiness,
  MapPin,
  Users,
  GraduationCap,
  Save,
  Pencil,
  X
} from 'lucide-react'
import { apiRequest } from '../../lib/api.js'
import { EmptyState } from '../shared/Page.jsx'

const EDUCATION_OPTIONS = [
  { value: 'high school', label: 'High School' },
  { value: 'diploma', label: 'Diploma' },
  { value: 'bachelors', label: "Bachelor's Degree" },
  { value: 'masters', label: "Master's Degree" },
  { value: 'phd', label: 'PhD' },
]

export default function AdminJobsTable({ jobs }) {
  const [education, setEducation] = useState({})
  const [saving, setSaving] = useState({})
  const [messages, setMessages] = useState({})
  const [editingJob, setEditingJob] = useState(null)
  const [editForm, setEditForm] = useState({})

  const openEditJob = (job) => {
    setEditingJob(job)
    setEditForm({
      title: job.title || '',
      description: job.description || '',
      requirements: Array.isArray(job.requirements)
        ? job.requirements.join('\n')
        : '',
      requiredSkills: Array.isArray(job.requiredSkills)
        ? job.requiredSkills.join(', ')
        : '',
      minEducation: job.minEducation || '',
      experienceLevel: job.experienceLevel ?? 0,
      salary: job.salary ?? '',
      location: job.location || '',
      jobType: job.jobType || 'full-time',
      position: job.position ?? 1,
    })
  }

  const handleEditChange = (field, value) => {
    setEditForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const saveEditedJob = async () => {
    if (!editingJob) return

    const jobId = editingJob._id

    setSaving((previous) => ({ ...previous, [jobId]: true }))
    setMessages((previous) => ({ ...previous, [jobId]: '' }))

    try {
      await apiRequest(`/job/update/${jobId}`, {
        method: 'PATCH',
        body: {
          ...editForm,
          salary: Number(editForm.salary),
          experienceLevel: Number(editForm.experienceLevel),
          position: Number(editForm.position),
          minEducation: editForm.minEducation || null,
        },
      })

      setEditingJob(null)
      window.location.reload()
    } catch (error) {
      setMessages((previous) => ({
        ...previous,
        [jobId]: error.message || 'Failed to update job.',
      }))
    } finally {
      setSaving((previous) => ({ ...previous, [jobId]: false }))
    }
  }

  const updateEducation = async (jobId) => {
    const selectedEducation = education[jobId]

    if (!selectedEducation) return

    setSaving((previous) => ({ ...previous, [jobId]: true }))
    setMessages((previous) => ({ ...previous, [jobId]: '' }))

    try {
      await apiRequest(`/job/update-education/${jobId}`, {
        method: 'PATCH',
        body: { minEducation: selectedEducation },
      })

      setMessages((previous) => ({
        ...previous,
        [jobId]: 'Minimum education updated successfully.',
      }))
    } catch (error) {
      setMessages((previous) => ({
        ...previous,
        [jobId]: error.message || 'Failed to update education.',
      }))
    } finally {
      setSaving((previous) => ({ ...previous, [jobId]: false }))
    }
  }

  if (!jobs.length) {
    return (
      <EmptyState
        icon={BriefcaseBusiness}
        title="Your next great hire starts with a role"
        copy="Post an opening and let candidates discover what makes your team a great place to work."
        action={
          <Link
            to="/admin/jobs/create"
            className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white"
          >
            Post a job
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-3">

      {/* Job Cards */}
      {jobs.map((job) => (
        <article
          key={job._id}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {job.title}
              </h3>

              <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                <MapPin size={15} />
                {job.location}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/admin/jobs/${job._id}/applicants`}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-600 hover:bg-indigo-100"
              >
                <Users size={16} />
                View applicants
                <ArrowRight size={15} />
              </Link>

              <button
                type="button"
                onClick={() => openEditJob(job)}
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-bold text-indigo-600 hover:bg-indigo-50"
              >
                <Pencil size={16} />
                Edit Job
              </button>
            </div>
          </div>

          {/* Minimum Education */}
          <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-4">
            <div className="min-w-56 flex-1">
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <GraduationCap size={16} />
                Minimum Education
              </label>

              <select
                value={education[job._id] ?? job.minEducation ?? ''}
                onChange={(e) =>
                  setEducation((previous) => ({
                    ...previous,
                    [job._id]: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
              >
                <option value="">No minimum requirement</option>
                {EDUCATION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => updateEducation(job._id)}
              disabled={saving[job._id] || !education[job._id]}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
            >
              <Save size={16} />
              Save
            </button>
          </div>

          {messages[job._id] && (
            <p className="mt-3 text-sm text-slate-600">
              {messages[job._id]}
            </p>
          )}
        </article>
      ))}

      {/* Edit Job Modal — outside jobs.map() */}
      {editingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Edit Job
              </h2>

              <button
                type="button"
                onClick={() => setEditingJob(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault()
                saveEditedJob()
              }}
              className="space-y-4"
            >
              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Job Title
                </label>
                <input
                  value={editForm.title}
                  onChange={(e) => handleEditChange('title', e.target.value)}
                  className="w-full rounded-xl border p-3"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Description
                </label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => handleEditChange('description', e.target.value)}
                  className="w-full rounded-xl border p-3"
                  rows={4}
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Requirements
                </label>
                <textarea
                  value={editForm.requirements}
                  onChange={(e) => handleEditChange('requirements', e.target.value)}
                  className="w-full rounded-xl border p-3"
                  rows={3}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Required Technical Skills
                </label>
                <input
                  value={editForm.requiredSkills}
                  onChange={(e) => handleEditChange('requiredSkills', e.target.value)}
                  className="w-full rounded-xl border p-3"
                  placeholder="React, Node.js, MongoDB"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Minimum Education
                </label>
                <select
                  value={editForm.minEducation}
                  onChange={(e) => handleEditChange('minEducation', e.target.value)}
                  className="w-full rounded-xl border p-3"
                >
                  <option value="">No minimum requirement</option>
                  {EDUCATION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.experienceLevel}
                    onChange={(e) => handleEditChange('experienceLevel', e.target.value)}
                    className="w-full rounded-xl border p-3"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Salary
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.salary}
                    onChange={(e) => handleEditChange('salary', e.target.value)}
                    className="w-full rounded-xl border p-3"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Location
                </label>
                <input
                  value={editForm.location}
                  onChange={(e) => handleEditChange('location', e.target.value)}
                  className="w-full rounded-xl border p-3"
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Job Type
                  </label>
                  <select
                    value={editForm.jobType}
                    onChange={(e) => handleEditChange('jobType', e.target.value)}
                    className="w-full rounded-xl border p-3"
                  >
                    <option value="full-time">Full Time</option>
                    <option value="part-time">Part Time</option>
                    <option value="contract">Contract</option>
                    <option value="internship">Internship</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Number of Openings
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editForm.position}
                    onChange={(e) => handleEditChange('position', e.target.value)}
                    className="w-full rounded-xl border p-3"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setEditingJob(null)}
                  className="rounded-xl border px-5 py-2.5 font-semibold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving[editingJob._id]}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 font-bold text-white disabled:opacity-50"
                >
                  {saving[editingJob._id] ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
