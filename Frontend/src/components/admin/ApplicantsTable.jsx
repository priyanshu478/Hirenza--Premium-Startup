
import { useState } from 'react'
import { FileText, Mail, Phone, UserRound, BrainCircuit } from 'lucide-react'
import { apiRequest } from '../../lib/api.js'
import ConfirmDialog from '../shared/ConfirmDialog.jsx'
import { EmptyState } from '../shared/Page.jsx'

const statusClass = {
  pending: 'bg-amber-50 text-amber-700',
  accepted: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-rose-50 text-rose-700'
}

const formatScore = (value) =>
  value == null ? 'Not available' : `${Number(value).toFixed(1)}%`


function AIRankingCard({ result }) {
  const breakdown = result.breakdown || {}

  const metrics = [
    ['Skills', breakdown.S_skill],
    ['Experience', breakdown.S_exp],
    ['Education', breakdown.S_edu],
    ['Location', breakdown.S_loc],
    ['Preferences', breakdown.S_pref]
  ]

  const getProgress = (value) => {
    if (value == null || !Number.isFinite(Number(value))) return 0
    return Math.min(100, Math.max(0, Number(value)))
  }

  const explanations = result.explanations || []

  const semanticExplanation = explanations.find((item) =>
    /semantic similarity/i.test(item)
  )

  const semanticValue = semanticExplanation?.match(
    /semantic similarity:\s*([\d.]+)\s*%/i
  )?.[1]

  const otherExplanations = explanations.filter(
    (item) => !/semantic similarity/i.test(item)
  )

  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-indigo-50 via-white to-orange-50 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-2.5">
            <BrainCircuit size={21} className="text-indigo-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">
              AI Match Analysis
            </h3>
            <p className="text-xs text-slate-500">
              Explainable candidate compatibility
            </p>
          </div>
        </div>

        <span className="rounded-full border border-indigo-100 bg-white px-3 py-1 text-xs font-semibold text-indigo-700">
          AI Powered
        </span>
      </div>

      <div className="space-y-6 p-5">

        {/* Overall Score */}
        <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-gradient-to-r from-indigo-50 to-orange-50 p-5">
          <div>
            <p className="text-sm font-medium text-slate-600">
              Overall Match Score
            </p>
            <p className="mt-1 text-4xl font-extrabold tracking-tight text-indigo-700">
              {formatScore(result.total_score)}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Combined candidate-job compatibility
            </p>
          </div>

          <div className="relative flex h-24 w-24 items-center justify-center rounded-full"
            style={{
              background: `conic-gradient(#4f46e5 ${getProgress(result.total_score) * 3.6}deg, #e2e8f0 0deg)`
            }}
          >
            <div className="flex h-[76px] w-[76px] items-center justify-center rounded-full bg-white">
              <span className="text-lg font-bold text-slate-800">
                {result.total_score == null
                  ? 'N/A'
                  : `${getProgress(result.total_score).toFixed(0)}%`}
              </span>
            </div>
          </div>
        </div>

        {/* Compatibility Breakdown */}
        <div>
          <div className="mb-4">
            <h4 className="font-bold text-slate-900">
              Compatibility Breakdown
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              Individual matching dimensions
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {metrics.map(([label, value]) => {
              const available =
                value != null && Number.isFinite(Number(value))

              return (
                <div
                  key={label}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-700">
                      {label}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {formatScore(value)}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500 transition-all duration-500"
                      style={{
                        width: `${available ? getProgress(value) : 0}%`
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Skills Analysis */}
        <div>
          <h4 className="mb-3 font-bold text-slate-900">
            Skills Analysis
          </h4>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                  ✓
                </span>
                <p className="text-sm font-bold text-emerald-800">
                  Matched Skills
                </p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {result.matched_skills?.length ? (
                  result.matched_skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-800"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">
                    No matched skills available
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-4">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-700">
                  !
                </span>
                <p className="text-sm font-bold text-rose-800">
                  Missing Skills
                </p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {result.missing_skills?.length ? (
                  result.missing_skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-800"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">
                    No missing skills reported
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Semantic Similarity */}
        {semanticValue != null && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-violet-100 bg-violet-50/60 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-violet-100 p-2">
                <BrainCircuit size={18} className="text-violet-700" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">
                  Semantic Similarity
                </p>
                <p className="text-xs text-slate-500">
                  Resume and job description context similarity
                </p>
              </div>
            </div>
            <span className="text-xl font-bold text-violet-700">
              {Number(semanticValue).toFixed(2)}%
            </span>
          </div>
        )}

        {/* AI Explanations */}
        {otherExplanations.length > 0 && (
          <div className="border-t border-slate-100 pt-5">
            <h4 className="mb-3 font-bold text-slate-900">
              AI Matching Insights
            </h4>

            <div className="space-y-2">
              {otherExplanations.map((explanation, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 rounded-xl bg-slate-50 p-3"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                    {index + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Scoring Method */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-bold text-slate-800">
            How AI Calculates Match Score
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-white p-3">
              <p className="text-2xl font-extrabold text-indigo-700">
                80%
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600">
                Structured Matching
              </p>
            </div>
            <div className="rounded-lg bg-white p-3">
              <p className="text-2xl font-extrabold text-orange-600">
                20%
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600">
                Semantic Similarity
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Final score combines structured compatibility and semantic
            similarity to provide an explainable candidate ranking.
          </p>
        </div>

      </div>
    </div>
  )
}


export default function ApplicantsTable({
  applications,
  onStatusUpdated,
  rankedCandidates = []
}) {
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const [declineTarget, setDeclineTarget] = useState(null)

  const rankedByCandidateId = new Map(
    rankedCandidates.map((candidate) => [
      candidate.candidate_id,
      candidate
    ])
  )
  const sortedApplications = [...applications].sort((a, b) => {
    const applicantAId = a.applicant?._id?.toString()
    const applicantBId = b.applicant?._id?.toString()

    const scoreA = rankedByCandidateId.get(applicantAId)?.total_score
    const scoreB = rankedByCandidateId.get(applicantBId)?.total_score

    const validA = Number.isFinite(Number(scoreA)) && scoreA != null
    const validB = Number.isFinite(Number(scoreB)) && scoreB != null

    if (!validA && !validB) return 0
    if (!validA) return 1
    if (!validB) return -1

    return Number(scoreB) - Number(scoreA)
  })

  const updateStatus = async (applicationId, status) => {
    setError('')
    setBusyId(applicationId)

    try {
      await apiRequest(`/application/status/${applicationId}/update`, {
        method: 'POST',
        body: { status }
      })
      onStatusUpdated(applicationId, status)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  const confirmDecline = async () => {
    if (!declineTarget) return
    await updateStatus(declineTarget.id, 'rejected')
    setDeclineTarget(null)
  }

  const declinePending = Boolean(
    declineTarget && busyId === declineTarget.id
  )

  if (!applications.length) {
    return (
      <EmptyState
        icon={UserRound}
        title="No applications yet"
        copy="When candidates apply for this role, their details will appear here."
      />
    )
  }

  return (
    <>
      <div className="space-y-4">
        {error && !declineTarget && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </p>
        )}

        {sortedApplications.map((application) => {
          const applicant = application.applicant || {}
          const status = (application.status || 'pending').toLowerCase()
          const aiResult = rankedByCandidateId.get(
            applicant._id?.toString()
          )

          return (
            <article
              key={application._id}
              className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6"
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-4">
                  <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-indigo-50 font-bold text-indigo-700">
                    {applicant.profile?.profilePhoto ? (
                      <img
                        src={applicant.profile.profilePhoto}
                        alt=""
                        className="size-full object-cover"
                      />
                    ) : (
                      applicant.fullname?.charAt(0)?.toUpperCase() || <UserRound size={20} />
                    )}
                  </span>

                  <div>
                    <h2 className="text-lg font-bold text-slate-950">
                      {applicant.fullname || 'Applicant'}
                    </h2>

                    <div className="mt-2 flex flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:gap-5">
                      <span className="inline-flex items-center gap-2">
                        <Mail size={14} />
                        {applicant.email || 'No email provided'}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <Phone size={14} />
                        {applicant.phoneNumber || 'No phone provided'}
                      </span>
                    </div>

                    {applicant.profile?.bio && (
                      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                        {applicant.profile.bio}
                      </p>
                    )}

                    {applicant.profile?.skills?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {applicant.profile.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {applicant.profile?.experience?.length > 0 && (
                      <p className="mt-3 text-sm text-slate-600">
                        <span className="font-semibold text-slate-700">
                          Experience:
                        </span>{' '}
                        {applicant.profile.experience.join(' · ')}
                      </p>
                    )}

                    {applicant.profile?.resume && (
                      <a
                        href={applicant.profile.resume}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-2 rounded-lg border border-indigo-200 px-3 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50"
                      >
                        <FileText size={14} />
                        {applicant.profile.resumeOriginalName || 'View resume'}
                      </a>
                    )}
                  </div>
                </div>

                <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold capitalize ${statusClass[status] || 'bg-slate-100 text-slate-600'}`}>
                  {status}
                </span>
              </div>

              {aiResult && <AIRankingCard result={aiResult} />}

              <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-400">
                  Applied {application.createdAt
                    ? new Date(application.createdAt).toLocaleDateString()
                    : 'recently'}
                </p>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setError('')
                      setDeclineTarget({
                        id: application._id,
                        name: applicant.fullname || 'this applicant'
                      })
                    }}
                    disabled={busyId === application._id || status === 'rejected'}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                  >
                    Decline
                  </button>

                  <button
                    onClick={() => updateStatus(application._id, 'accepted')}
                    disabled={busyId === application._id || status === 'accepted'}
                    className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
                  >
                    {busyId === application._id ? 'Saving…' : 'Accept'}
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      <ConfirmDialog
        open={Boolean(declineTarget)}
        title="Decline this application?"
        description={declineTarget
          ? `This will mark ${declineTarget.name} as declined.`
          : ''}
        confirmLabel="Decline application"
        pendingLabel="Updating…"
        pending={declinePending}
        error={declineTarget ? error : ''}
        variant="danger"
        onConfirm={confirmDecline}
        onCancel={() => {
          if (!declinePending) setDeclineTarget(null)
        }}
      />
    </>
  )
}
