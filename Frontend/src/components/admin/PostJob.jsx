import { useEffect, useState } from 'react'
import { ArrowLeft, BriefcaseBusiness } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest } from '../../lib/api.js'
import { PageContainer } from '../shared/Page.jsx'

const initialForm = {
  title: '',
  description: '',
  requirements: '',
  requiredSkills: '',
  minEducation: '',
  salary: '',
  location: '',
  jobType: 'full-time',
  experience: '',
  position: '1',
  companyId: ''
}

export default function PostJob() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [companies, setCompanies] = useState([])
  const [loadingCompanies, setLoadingCompanies] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    apiRequest('/company/get')
      .then((data) => {
        if (active) setCompanies(data.companies || [])
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoadingCompanies(false)
      })

    return () => {
      active = false
    }
  }, [])

  const update = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')

    if (!companies.some((company) => company._id === form.companyId)) {
      setError('Register a company before posting a job.')
      return
    }

    setSaving(true)

    try {
      await apiRequest('/job/post', {
        method: 'POST',
        body: {
          ...form,
          requirements: form.requirements
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
          requiredSkills: form.requiredSkills
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
          salary: Number(form.salary),
          experience: Number(form.experience),
          position: Number(form.position)
        }
      })

      navigate('/admin/jobs', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageContainer className="max-w-4xl">
      <Link
        to="/admin/jobs"
        className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={16} /> Back to jobs
      </Link>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-9">
        <span className="grid size-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-700">
          <BriefcaseBusiness size={22} />
        </span>

        <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
          Create an opportunity
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Post a new role
        </h1>

        <p className="mt-3 leading-7 text-slate-600">
          Set clear expectations so the right people can picture themselves on your team.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-700"
          >
            {error}
          </p>
        )}

        <form onSubmit={submit} className="mt-7 grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">
            Job title
            <input
              required
              name="title"
              value={form.title}
              onChange={update}
              placeholder="e.g. Senior Product Designer"
              className="form-control"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">
            Role description
            <textarea
              required
              minLength="20"
              rows="5"
              name="description"
              value={form.description}
              onChange={update}
              placeholder="What will this person do? What makes the role exciting?"
              className="form-control"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">
            Requirements
            <span className="font-normal text-slate-400"> (separate with commas)</span>
            <textarea
              required
              rows="3"
              name="requirements"
              value={form.requirements}
              onChange={update}
              placeholder="Problem solving, communication, teamwork, system design"
              className="form-control"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">
            Required Technical Skills
            <span className="font-normal text-slate-400"> (separate with commas)</span>
            <textarea
              rows="3"
              name="requiredSkills"
              value={form.requiredSkills}
              onChange={update}
              placeholder="React, JavaScript, Node.js, MongoDB, Express"
              className="form-control"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Minimum Education
            <select
              name="minEducation"
              value={form.minEducation}
              onChange={update}
              className="form-control"
            >
              <option value="">No specific requirement</option>
              <option value="high school">High School (10th/12th)</option>
              <option value="diploma">Diploma</option>
              <option value="bachelors">Bachelor's (B.Tech, B.E., BCA, etc.)</option>
              <option value="masters">Master's (M.Tech, MBA, M.Sc., etc.)</option>
              <option value="phd">PhD</option>
            </select>
        </label>

          <label className="block text-sm font-semibold text-slate-700">
            Annual salary (₹)
            <input
              required
              type="number"
              min="1"
              name="salary"
              value={form.salary}
              onChange={update}
              placeholder="e.g. 1200000"
              className="form-control"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Location
            <input
              required
              name="location"
              value={form.location}
              onChange={update}
              placeholder="City or remote"
              className="form-control"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Employment type
            <select
              name="jobType"
              value={form.jobType}
              onChange={update}
              className="form-control"
            >
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Experience (years)
            <input
              required
              type="number"
              min="0"
              name="experience"
              value={form.experience}
              onChange={update}
              placeholder="e.g. 3"
              className="form-control"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Open positions
            <input
              required
              type="number"
              min="1"
              name="position"
              value={form.position}
              onChange={update}
              className="form-control"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Company
            <select
              required
              name="companyId"
              value={form.companyId}
              onChange={update}
              disabled={loadingCompanies || !companies.length}
              className="form-control"
            >
              <option value="">
                {loadingCompanies
                  ? 'Loading companies…'
                  : companies.length
                    ? 'Select a company'
                    : 'Register a company first'}
              </option>

              {companies.map((company) => (
                <option value={company._id} key={company._id}>
                  {company.companyName}
                </option>
              ))}
            </select>
          </label>

          {!loadingCompanies && !companies.length && (
            <Link
              to="/admin/companies/create"
              className="text-sm font-bold text-indigo-600 hover:text-indigo-800 sm:col-span-2"
            >
              Register your company first →
            </Link>
          )}

          <div className="flex justify-end sm:col-span-2">
            <button
              disabled={saving || loadingCompanies || !companies.length}
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Publishing…' : 'Publish job'}
            </button>
          </div>
        </form>
      </section>
    </PageContainer>
  )
}
