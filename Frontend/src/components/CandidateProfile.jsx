
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  FileText,
  FileUp,
  Mail,
  Phone,
  Upload,
  UserRound,
} from 'lucide-react'

import { apiRequest } from '../lib/api.js'
import { uploadProfileResume } from '../lib/profileAssets.js'
import { useAuth } from '../context/AuthContext.jsx'
import AppliedJobTable from './AppliedJobTable.jsx'
import UpdateProfileDialog from './UpdateProfileDialog.jsx'
import { PageContainer, StatusMessage } from './shared/Page.jsx'

const RESUME_MAX_BYTES = 10 * 1024 * 1024

export default function CandidateProfile() {
  const { user, signIn } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const [applications, setApplications] = useState([])
  const [applicationsLoading, setApplicationsLoading] = useState(true)
  const [applicationsError, setApplicationsError] = useState('')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [resumeLoading, setResumeLoading] = useState(false)
  const [resumeError, setResumeError] = useState('')

  const resumeInputRef = useRef(null)
  const profile = user?.profile || {}

  // Fetch applications
  useEffect(() => {
    let active = true

    apiRequest('/application/get')
      .then((data) => {
        if (active) setApplications(data.application || [])
      })
      .catch((requestError) => {
        if (active) setApplicationsError(requestError.message)
      })
      .finally(() => {
        if (active) setApplicationsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  // Open profile settings from URL
  useEffect(() => {
    if (searchParams.get('settings') === '1') {
      setDialogOpen(true)
    }
  }, [searchParams])

  const closeDialog = () => {
    setDialogOpen(false)

    if (searchParams.has('settings')) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('settings')
      setSearchParams(nextParams, { replace: true })
    }
  }

  // Profile completion fields
  const completionFields = [
    {
      label: 'Full name',
      complete: Boolean(user?.fullname?.trim()),
    },
    {
      label: 'Email address',
      complete: Boolean(user?.email?.trim()),
    },
    {
      label: 'Phone number',
      complete: Boolean(user?.phoneNumber?.trim()),
    },
    {
      label: 'Professional summary',
      complete: Boolean(profile.bio?.trim()),
    },
    {
      label: 'Skills',
      complete: Boolean(profile.skills?.length),
    },
    {
      label: 'Education',
      complete: Boolean(
        profile.education?.degree?.trim() ||
        profile.education?.branch?.trim()
      ),
    },
    {
      label: 'Experience',
      complete: profile.experienceYears != null,
    },
    {
      label: 'Location',
      complete: Boolean(profile.location?.trim()),
    },
    {
      label: 'Job preferences',
      complete: Boolean(profile.preferences?.jobType),
    },
    {
      label: 'Resume',
      complete: Boolean(profile.resume),
    },
    {
      label: 'Profile photo',
      complete: Boolean(profile.profilePhoto),
    },
  ]

  const completedFields = completionFields.filter(
    ({ complete }) => complete
  ).length

  const completion = Math.round(
    (completedFields / completionFields.length) * 100
  )

  // Resume upload
  const uploadResume = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) return

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setResumeError('Choose a PDF file for your resume.')
      return
    }

    if (file.size > RESUME_MAX_BYTES) {
      setResumeError('Resume must be 10 MB or smaller.')
      return
    }

    setResumeError('')
    setResumeLoading(true)

    try {
      const updatedUser = await uploadProfileResume(file)
      signIn(updatedUser)
    } catch (requestError) {
      setResumeError(requestError.message)
    } finally {
      setResumeLoading(false)
    }
  }

  return (
    <PageContainer className="space-y-8">

      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/profile"
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-700"
          >
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>

          <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">
            Candidate profile
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Your professional profile
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Share your experience, skills, and the next step you’re looking for.
          </p>
        </div>
      </header>

      {/* Profile Banner */}
      <section
        aria-labelledby="candidate-name"
        className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.03]"
      >
        <div className="relative h-36 overflow-hidden bg-slate-950 sm:h-44">
          <span
            aria-hidden="true"
            className="absolute -right-10 -top-32 size-80 rounded-full border border-white/[0.08]"
          />

          <span
            aria-hidden="true"
            className="absolute right-24 -top-24 size-56 rounded-full border border-white/[0.08]"
          />

          <div className="absolute bottom-5 left-5 text-white sm:bottom-7 sm:left-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-200">
              Your career story
            </p>

            <p className="mt-1 text-lg font-semibold">
              Show teams what you bring.
            </p>
          </div>

          <span className="absolute bottom-0 h-1 w-full bg-indigo-500" />
        </div>

        <div className="px-5 pb-6 sm:px-8 sm:pb-8">
          <div className="relative z-10 -mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end">

              {/* Profile Photo */}
              <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-white bg-orange-100 text-3xl font-extrabold text-indigo-700 shadow-lg shadow-slate-950/10 sm:size-28">
                {profile.profilePhoto ? (
                  <img
                    src={profile.profilePhoto}
                    alt={`${user?.fullname || 'Candidate'} profile`}
                    className="size-full object-cover"
                  />
                ) : (
                  user?.fullname?.charAt(0)?.toUpperCase() || (
                    <UserRound size={34} />
                  )
                )}
              </div>

              <div className="min-w-0 pb-1">
                <h2
                  id="candidate-name"
                  className="break-words text-2xl font-bold leading-tight text-slate-950 sm:text-3xl"
                >
                  {user?.fullname || 'Your name'}
                </h2>

                <p className="mt-1 text-sm font-medium text-slate-500">
                  Job seeker
                  <span className="mx-1.5 text-slate-300">·</span>
                  Open to your next opportunity
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Profile Layout */}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.75fr)]">

        {/* Left Column */}
        <div className="space-y-5">

          {/* About You */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-700">
                  About you
                </p>

                <h2 className="mt-1 text-xl font-bold text-slate-950">
                  Professional summary
                </h2>
              </div>

              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-orange-50 text-indigo-700">
                <UserRound size={21} />
              </span>
            </div>

            {profile.bio ? (
              <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-600">
                {profile.bio}
              </p>
            ) : (
              <div className="mt-5 rounded-2xl bg-slate-50 p-5">
                <p className="text-sm leading-6 text-slate-600">
                  Add a short introduction about your experience, strengths,
                  and the work you’re looking for.
                </p>

                <button
                  type="button"
                  onClick={() => setDialogOpen(true)}
                  className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-indigo-700 transition hover:text-indigo-900"
                >
                  Add a summary
                  <ArrowRight size={15} />
                </button>
              </div>
            )}
          </section>

          {/* Education */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-700">
              Academic background
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-950">
              Education
            </h2>

            {profile.education?.degree || profile.education?.branch ? (
              <div className="mt-5 rounded-2xl bg-slate-50 p-4">
                <p className="font-bold text-slate-900">
                  {profile.education.degree || 'Degree not added'}
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  {profile.education.branch || 'Branch not added'}
                </p>

                {profile.education.graduationYear && (
                  <p className="mt-2 text-xs text-slate-500">
                    Graduation: {profile.education.graduationYear}
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">
                  Education details not added yet.
                </p>

                <button
                  type="button"
                  onClick={() => setDialogOpen(true)}
                  className="mt-3 text-sm font-bold text-indigo-700 hover:text-indigo-900"
                >
                  Add education details
                </button>
              </div>
            )}
          </section>

          {/* Professional Experience */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-700">
              Professional background
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-950">
              Total experience
            </h2>

            <p className="mt-4 text-2xl font-bold text-slate-900">
              {profile.experienceYears ?? 0} years
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Total professional experience
            </p>

            {profile.experience?.length > 0 && (
              <ul className="mt-5 space-y-3">
                {profile.experience.map((item, index) => (
                  <li
                    key={`${item}-${index}`}
                    className="flex gap-3 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-700"
                  >
                    <BriefcaseBusiness
                      size={18}
                      className="mt-0.5 shrink-0 text-indigo-600"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Location and Job Preferences */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-700">
              Career preferences
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-950">
              Preferred opportunities
            </h2>

            <div className="mt-5 space-y-4 text-sm text-slate-600">

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Current location
                </p>
                <p className="mt-1 font-semibold text-slate-800">
                  {profile.location || 'Not added'}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Preferred job type
                </p>
                <p className="mt-1 font-semibold capitalize text-slate-800">
                  {profile.preferences?.jobType?.replace('-', ' ') || 'Not selected'}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Minimum expected salary
                </p>
                <p className="mt-1 font-semibold text-slate-800">
                  {profile.preferences?.minSalary ?? 0}
                </p>
              </div>
            </div>
          </section>

          {/* Skills */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-700">
                  What you do best
                </p>

                <h2 className="mt-1 text-xl font-bold text-slate-950">
                  Skills
                </h2>
              </div>

              {profile.skills?.length > 0 && (
                <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                  {profile.skills.length} listed
                </span>
              )}
            </div>

            {profile.skills?.length ? (
              <div className="mt-5 flex flex-wrap gap-2.5">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-orange-100 bg-orange-50 px-4 py-2 text-sm font-semibold text-indigo-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-5 rounded-2xl bg-slate-50 p-5 text-sm leading-6 text-slate-600">
                Add the skills you use most to help recruiters understand your strengths.
              </p>
            )}
          </section>

        </div>

        {/* Right Column */}
        <aside className="space-y-5">

          {/* Profile Completion */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-4">
              <div
                className="grid size-16 shrink-0 place-items-center rounded-full"
                role="progressbar"
                aria-label="Profile completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={completion}
                style={{
                  background: `conic-gradient(#f15a38 ${completion}%, #f1f1ee ${completion}% 100%)`,
                }}
              >
                <span className="grid size-[52px] place-items-center rounded-full bg-white text-sm font-bold text-slate-950">
                  {completion}%
                </span>
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-950">
                  Profile strength
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {completedFields} of {completionFields.length} details complete
                </p>
              </div>
            </div>

            <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-500 transition-[width] duration-500"
                style={{ width: `${completion}%` }}
              />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-2.5">
              {completionFields.map(({ label, complete }) => (
                <p
                  key={label}
                  className={`flex min-w-0 items-center gap-2 text-xs ${
                    complete ? 'text-slate-600' : 'text-slate-400'
                  }`}
                >
                  <span
                    className={`grid size-4 shrink-0 place-items-center rounded-full ${
                      complete
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-100 text-transparent'
                    }`}
                  >
                    <Check size={10} strokeWidth={3} />
                  </span>

                  <span className="truncate">{label}</span>
                </p>
              ))}
            </div>
          </section>

          {/* Contact Information */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-700">
              Stay connected
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-950">
              Contact information
            </h2>

            <div className="mt-5 space-y-3">
              <p className="flex min-w-0 items-center gap-3 rounded-2xl bg-slate-50 p-3 text-sm text-slate-700">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-indigo-700">
                  <Mail size={18} />
                </span>

                <span className="break-all">
                  {user?.email || 'Email not provided'}
                </span>
              </p>

              <p className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 text-sm text-slate-700">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-indigo-700">
                  <Phone size={18} />
                </span>

                {user?.phoneNumber || 'Phone not provided'}
              </p>
            </div>
          </section>

          {/* Resume */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-orange-50 text-indigo-700">
                <FileText size={22} />
              </span>

              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-700">
                  Your document
                </p>

                <h2 className="mt-1 text-lg font-bold text-slate-950">
                  Resume
                </h2>

                <p className="mt-1 truncate text-sm text-slate-500">
                  {profile.resume
                    ? profile.resumeOriginalName || 'Resume uploaded'
                    : 'PDF file · up to 10 MB'}
                </p>
              </div>
            </div>

            {profile.resume && (
              <a
                href={profile.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-indigo-700 transition hover:text-indigo-900"
              >
                <FileText size={16} />
                View current resume
                <ArrowRight size={15} />
              </a>
            )}

            <input
              ref={resumeInputRef}
              type="file"
              accept="application/pdf,.pdf"
              onChange={uploadResume}
              className="sr-only"
              aria-label="Choose a PDF resume"
            />

            <button
              type="button"
              onClick={() => resumeInputRef.current?.click()}
              disabled={resumeLoading}
              className="mt-5 flex w-full flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-indigo-300 hover:bg-orange-50/60 focus-visible:border-indigo-400 disabled:cursor-wait disabled:opacity-70"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-white text-indigo-700 shadow-sm">
                {resumeLoading ? (
                  <FileUp size={22} className="animate-pulse" />
                ) : (
                  <Upload size={22} />
                )}
              </span>

              <span className="mt-3 text-sm font-bold text-slate-900">
                {resumeLoading
                  ? 'Uploading resume…'
                  : profile.resume
                    ? 'Replace resume'
                    : 'Upload your resume'}
              </span>

              <span className="mt-1 text-xs text-slate-500">
                {resumeLoading
                  ? 'Please keep this page open'
                  : 'Choose a PDF file from your device'}
              </span>
            </button>

            {resumeError && (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700"
              >
                {resumeError}
              </p>
            )}
          </section>

        </aside>
      </div>

      {/* Recent Applications */}
      <section aria-labelledby="recent-applications-title">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-700">
              Your job search
            </p>

            <h2
              id="recent-applications-title"
              className="mt-1 text-2xl font-bold tracking-tight text-slate-950"
            >
              Recent applications
            </h2>
          </div>

          <Link
            to="/applications"
            className="inline-flex items-center gap-2 text-sm font-bold text-indigo-700 transition hover:text-indigo-900"
          >
            View all applications
            <ArrowRight size={16} />
          </Link>
        </div>

        {applicationsError && (
          <div className="mb-4">
            <StatusMessage error>
              {applicationsError}
            </StatusMessage>
          </div>
        )}

        {applicationsLoading ? (
          <div className="h-40 animate-pulse rounded-3xl border border-slate-200 bg-white" />
        ) : (
          !applicationsError && (
            <AppliedJobTable
              applications={applications}
              limit={3}
            />
          )
        )}
      </section>

      {/* Update Profile Dialog */}
      <UpdateProfileDialog
        open={dialogOpen}
        onClose={closeDialog}
        user={user}
        onUpdated={(nextUser) => signIn(nextUser)}
      />

    </PageContainer>
  )
}
