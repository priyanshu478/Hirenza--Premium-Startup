
import { useEffect, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { MapPin, Search } from 'lucide-react'
import { apiRequest } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import FilterCard from './FilterCard.jsx'
import Job from './Job.jsx'
import AIJobRecommendations from '../components/AIJobRecommendations.jsx'
import { EmptyState, PageContainer, StatusMessage } from './shared/Page.jsx'

const FILTER_KEYS = [
  'location',
  'jobType',
  'minSalary',
  'maxSalary',
  'minExperience',
  'maxExperience',
  'sort',
]

function readFilters(params) {
  return {
    search: params.get('search') || '',
    location: params.get('location') || '',
    jobType: params.get('jobType') || '',
    minSalary: params.get('minSalary') || '',
    maxSalary: params.get('maxSalary') || '',
    minExperience: params.get('minExperience') || '',
    maxExperience: params.get('maxExperience') || '',
    sort: params.get('sort') || 'latest',
  }
}

export default function Jobs() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const paramsKey = params.toString()

  const [filters, setFilters] = useState(() => readFilters(params))
  const [jobs, setJobs] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 0,
    total: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const isRecruiter = user?.role === 'recruiter'
  const isStudent = user?.role === 'student'

  useEffect(() => {
    setFilters(readFilters(new URLSearchParams(paramsKey)))
  }, [paramsKey])

  useEffect(() => {
    // Recruiters should not fetch the candidate jobs page.
    if (isRecruiter) {
      setLoading(false)
      return
    }

    let active = true

    const requestParams = new URLSearchParams(paramsKey)
    const apiParams = new URLSearchParams()

    const keyword = requestParams.get('search')

    if (keyword) {
      apiParams.set('keyword', keyword)
    }

    for (const key of FILTER_KEYS) {
      const value = requestParams.get(key)

      if (value && value !== 'latest') {
        apiParams.set(key, value)
      }
    }

    const page = requestParams.get('page')

    if (page) {
      apiParams.set('page', page)
    }

    setLoading(true)
    setError('')

    apiRequest(`/job/get?${apiParams.toString()}`)
      .then((data) => {
        if (!active) return

        setJobs(data.jobs || [])
        setPagination(
          data.pagination || {
            page: 1,
            pages: 0,
            total: data.jobs?.length || 0,
          }
        )
      })
      .catch((requestError) => {
        if (!active) return
        setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [paramsKey, isRecruiter])

  const updateFilter = (key, value) => {
    setFilters((current) => ({
      ...current,
      [key]: value,
    }))
  }

  const applyFilters = (event) => {
    event?.preventDefault()

    const next = new URLSearchParams()

    for (const [key, value] of Object.entries(filters)) {
      if (value && !(key === 'sort' && value === 'latest')) {
        next.set(key, value.trim())
      }
    }

    setParams(next)
  }

  const changePage = (page) => {
    const next = new URLSearchParams(paramsKey)
    next.set('page', String(page))
    setParams(next)
  }

  const clearFilters = () => {
    setFilters(readFilters(new URLSearchParams()))
    setParams({})
  }

  // Recruiters belong in the employer dashboard.
  if (isRecruiter) {
    return <Navigate to="/admin/jobs" replace />
  }

  return (
    <PageContainer>
      <section className="rounded-[2rem] bg-slate-950 px-6 py-10 text-white sm:px-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-300">
          Find your fit
        </p>

        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
          Opportunities, meet you.
        </h1>

        <p className="mt-3 max-w-2xl text-slate-300">
          Search real openings by keyword, location, experience, and salary.
        </p>

        <form
          onSubmit={applyFilters}
          className="mt-7 grid gap-2 rounded-2xl bg-white p-2 sm:grid-cols-[1fr_1fr_auto]"
        >
          <label className="flex items-center gap-3 px-3 py-2 text-slate-400">
            <Search size={18} className="text-indigo-600" />
            <input
              value={filters.search}
              onChange={(event) => updateFilter('search', event.target.value)}
              placeholder="Title or keyword"
              aria-label="Search jobs"
              className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
          </label>

          <label className="flex items-center gap-3 border-slate-100 px-3 py-2 text-slate-400 sm:border-l">
            <MapPin size={18} className="text-indigo-600" />
            <input
              value={filters.location}
              onChange={(event) => updateFilter('location', event.target.value)}
              placeholder="City or location"
              aria-label="Job location"
              className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
          </label>

          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
          >
            Search roles
          </button>
        </form>
      </section>

      {/* AI recommendations are exclusively for students. */}
      {isStudent && (
        <div className="mt-8">
          <AIJobRecommendations />
        </div>
      )}

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[260px_1fr]">
        <FilterCard
          filters={filters}
          onChange={updateFilter}
          onApply={applyFilters}
          onClear={clearFilters}
        />

        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Your next opportunity
              </p>

              <h2 className="mt-1 text-2xl font-bold text-slate-950">
                {loading
                  ? 'Finding roles…'
                  : `${pagination.total} open ${
                      pagination.total === 1 ? 'role' : 'roles'
                    }`}
              </h2>
            </div>

            {pagination.pages > 1 && (
              <p className="text-sm text-slate-500">
                Page {pagination.page} of {pagination.pages}
              </p>
            )}
          </div>

          {error && (
            <StatusMessage error>
              {error}{' '}
              {error.toLowerCase().includes('unauthorized') && (
                <Link className="ml-1 font-bold underline" to="/login">
                  Log in to continue.
                </Link>
              )}
            </StatusMessage>
          )}

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-56 animate-pulse rounded-3xl bg-slate-200"
                />
              ))}
            </div>
          ) : jobs.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {jobs.map((job) => (
                <Job key={job._id} job={job} />
              ))}
            </div>
          ) : (
            !error && (
              <EmptyState
                title="No roles match those filters yet"
                copy="Try a different title, location, or salary range. New opportunities appear as teams post them."
                action={
                  <button
                    onClick={clearFilters}
                    className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white"
                  >
                    Clear filters
                  </button>
                }
              />
            )
          )}

          {!loading && pagination.pages > 1 && (
            <nav
              className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5"
              aria-label="Job result pages"
            >
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => changePage(pagination.page - 1)}
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-slate-500">
                Page {pagination.page} of {pagination.pages}
              </span>

              <button
                type="button"
                disabled={pagination.page >= pagination.pages}
                onClick={() => changePage(pagination.page + 1)}
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          )}
        </section>
      </div>
    </PageContainer>
  )
}
