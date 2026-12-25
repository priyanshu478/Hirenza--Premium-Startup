
import { useEffect, useState } from 'react'
import { ArrowLeft, MapPin, BrainCircuit } from 'lucide-react'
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

  const [rankedCandidates, setRankedCandidates] = useState([])
  const [rankingLoading, setRankingLoading] = useState(false)
  const [rankingError, setRankingError] = useState('')
  const [rankingCompleted, setRankingCompleted] = useState(false)

  useEffect(() => {
    let active = true

    apiRequest(`/application/${id}/applicants`)
      .then((data) => {
        if (active) {
          setJob(data.job)
          setApplications(data.job?.applications || [])
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  const onStatusUpdated = (applicationId, status) => {
    setApplications((current) =>
      current.map((application) =>
        application._id === applicationId
          ? { ...application, status }
          : application
      )
    )
  }

  const rankCandidates = async () => {
    setRankingLoading(true)
    setRankingError('')
    setRankedCandidates([])
    setRankingCompleted(false)

    try {
      const result = await apiRequest(
        `/application/${id}/ai-rank`,
        { method: 'POST' }
      )

      const candidates = result.ranked_candidates || []

      setRankedCandidates(candidates)
      setRankingCompleted(true)
    } catch (requestError) {
      setRankingError(requestError.message)
    } finally {
      setRankingLoading(false)
    }
  }

  return (
    <PageContainer>
      <Link
        to="/admin/jobs"
        className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={16} />
        Back to jobs
      </Link>

      {error && (
        <div className="mb-5">
          <StatusMessage error>{error}</StatusMessage>
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-3xl bg-slate-200" />
      ) : job ? (
        <>
          <div className="mb-8 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
              Candidate pipeline
            </p>

            <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-950">
                  {job.title}
                </h1>

                <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                  <MapPin size={15} />
                  {job.location} · {job.company?.companyName || 'Company'}
                </p>
              </div>

              <span className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-700">
                {applications.length} applicant
                {applications.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <button
                onClick={rankCandidates}
                disabled={rankingLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <BrainCircuit size={18} />

                {rankingLoading
                  ? 'AI is ranking candidates...'
                  : 'AI Rank Candidates'}
              </button>

              <p className="mt-2 text-xs text-slate-500">
                AI-generated recommendations are advisory. Final hiring
                decisions remain with the recruiter.
              </p>

              {rankingError && (
                <p
                  role="alert"
                  className="mt-3 text-sm text-rose-600"
                >
                  {rankingError}
                </p>
              )}

              {rankingCompleted && (
                <p
                  role="status"
                  className="mt-3 text-sm font-semibold text-emerald-700"
                >
                  {rankedCandidates.length > 0
                    ? `AI ranking completed for ${rankedCandidates.length} candidate(s).`
                    : 'No pending applicants available for AI ranking.'}
                </p>
              )}
            </div>
          </div>

          <ApplicantsTable
            applications={applications}
            onStatusUpdated={onStatusUpdated}
            rankedCandidates={rankedCandidates}
          />
        </>
      ) : null}
    </PageContainer>
  )
}
