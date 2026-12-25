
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

  return (
    <div className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5">
      <div className="flex items-center gap-2">
        <BrainCircuit size={18} className="text-indigo-600" />
        <h3 className="font-bold text-indigo-950">AI Match Analysis</h3>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <div>
          <p className="text-xs text-slate-500">Overall match score</p>
          <p className="text-3xl font-bold text-indigo-700">
            {formatScore(result.total_score)}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[
          ['Skills', breakdown.S_skill],
          ['Experience', breakdown.S_exp],
          ['Education', breakdown.S_edu],
          ['Location', breakdown.S_loc],
          ['Preferences', breakdown.S_pref]
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl bg-white p-3">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 font-semibold text-slate-800">
              {formatScore(value)}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            Matched skills
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {result.matched_skills?.length ? (
              result.matched_skills.map((skill) => (
                <span key={skill} className="rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-800">
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500">No matched skills available</span>
            )}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-rose-700">
            Missing skills
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {result.missing_skills?.length ? (
              result.missing_skills.map((skill) => (
                <span key={skill} className="rounded-full bg-rose-100 px-3 py-1 text-xs text-rose-800">
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500">No missing skills reported</span>
            )}
          </div>
        </div>
      </div>

      {result.explanations?.length > 0 && (
        <div className="mt-4 border-t border-indigo-100 pt-4">
          <p className="text-sm font-semibold text-slate-800">
            AI explanations
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
            {result.explanations.map((explanation, index) => (
              <li key={index}>{explanation}</li>
            ))}
          </ul>
        </div>
      )}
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

        {applications.map((application) => {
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
