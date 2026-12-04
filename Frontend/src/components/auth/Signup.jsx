import { useEffect, useState } from 'react'
import { ArrowLeft, Briefcase, MailCheck, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest } from '../../lib/api.js'
import { PageContainer } from '../shared/Page.jsx'

export default function Signup() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullname: '', email: '', phoneNumber: '', password: '', role: 'student' })
  const [phase, setPhase] = useState('details')
  const [otp, setOtp] = useState('')
  const [email, setEmail] = useState('')
  const [secondsUntilResend, setSecondsUntilResend] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (phase !== 'verify' || secondsUntilResend <= 0) return undefined
    const timer = window.setTimeout(() => setSecondsUntilResend((seconds) => seconds - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [phase, secondsUntilResend])

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const requestCode = async (event) => {
    if (event) event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await apiRequest('/user/register', { method: 'POST', body: form })
      setEmail(data.email || form.email.trim())
      setOtp('')
      setPhase('verify')
      setSecondsUntilResend(60)
    } catch (requestError) {
      setError(requestError.message)
      if (requestError.retryAfterSeconds) setSecondsUntilResend(requestError.retryAfterSeconds)
    } finally {
      setLoading(false)
    }
  }

  const verifyCode = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await apiRequest('/user/verify-email', { method: 'POST', body: { email, otp } })
      navigate('/login', { replace: true, state: { message: data.message || 'Email verified. You can now sign in.' } })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageContainer className="max-w-6xl">
      <div className="grid overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl shadow-slate-900/5 lg:grid-cols-[.9fr_1.1fr]">
        <aside className="relative hidden min-h-[680px] flex-col justify-between overflow-hidden bg-indigo-700 p-10 text-white lg:flex">
          <div className="absolute -bottom-36 -left-24 size-96 rounded-full bg-cyan-300/20 blur-[80px]" />
          <div className="relative flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-white/15"><Briefcase size={19} /></span><span className="text-xl font-extrabold">hirenza<span className="text-indigo-200">.</span></span></div>
          <div className="relative max-w-md"><span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold"><Sparkles size={14} />Make your move</span><h1 className="text-4xl font-bold leading-tight tracking-tight">Your next opportunity starts here.</h1><p className="mt-4 leading-7 text-indigo-100">Create your free account to discover jobs, keep your applications in one place, and connect with growing teams.</p><div className="mt-8 grid grid-cols-2 gap-3">{[['Discover', 'Roles that fit'], ['Connect', 'Teams that care']].map(([title, copy]) => <div key={title} className="rounded-2xl border border-white/15 bg-white/10 p-4"><p className="font-bold">{title}</p><p className="mt-1 text-xs text-indigo-100">{copy}</p></div>)}</div></div>
          <p className="relative text-xs text-indigo-100">Build a career that feels like yours.</p>
        </aside>
        <div className="p-6 sm:p-10 lg:p-14">
          <div className="mx-auto max-w-md">
            <Link to="/" className="text-sm font-bold text-indigo-600 lg:hidden">← hirenza.</Link>
            {phase === 'details' ? (
              <>
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Get started</p><h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Create your account</h2><p className="mt-2 text-sm leading-6 text-slate-500">Join Hirenza and take the next step in your journey.</p>
                {error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-700">{error}</p>}
                <form onSubmit={requestCode} className="mt-7 space-y-4">
                  <fieldset><legend className="mb-2 text-sm font-semibold text-slate-700">Create an account as</legend><div className="grid grid-cols-2 gap-3">{[['student', 'Job seeker'], ['recruiter', 'Recruiter']].map(([value, label]) => <label key={value} className={`cursor-pointer rounded-xl border px-4 py-3 text-center text-sm font-semibold transition ${form.role === value ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-100' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}><input type="radio" name="role" value={value} checked={form.role === value} onChange={update} className="sr-only" />{label}</label>)}</div></fieldset>
                  <label className="block text-sm font-semibold text-slate-700">Full name<input required autoComplete="name" name="fullname" value={form.fullname} onChange={update} placeholder="Your name" className="form-control" /></label>
                  <label className="block text-sm font-semibold text-slate-700">Email address<input required type="email" autoComplete="email" name="email" value={form.email} onChange={update} placeholder="you@example.com" className="form-control" /></label>
                  <label className="block text-sm font-semibold text-slate-700">Phone number<input required type="tel" autoComplete="tel" name="phoneNumber" value={form.phoneNumber} onChange={update} placeholder="10-digit phone number" className="form-control" /></label>
                  <label className="block text-sm font-semibold text-slate-700">Password<input required type="password" autoComplete="new-password" minLength="6" name="password" value={form.password} onChange={update} placeholder="At least 6 characters" className="form-control" /></label>
                  <button disabled={loading} className="mt-2 w-full rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60">{loading ? 'Sending verification code…' : 'Continue with email verification'}</button>
                </form>
                <p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-800">Sign in</Link></p>
              </>
            ) : (
              <>
                <button type="button" onClick={() => { setPhase('details'); setError('') }} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"><ArrowLeft size={16} /> Back to details</button>
                <span className="mt-7 grid size-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600"><MailCheck size={23} /></span>
                <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Email verification</p><h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Check your inbox</h2><p className="mt-3 text-sm leading-6 text-slate-500">We sent a 6-digit code to <strong className="break-all text-slate-800">{email}</strong>. Enter it below to finish creating your account.</p>
                {error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-700">{error}</p>}
                <form onSubmit={verifyCode} className="mt-7">
                  <label htmlFor="signup-otp" className="block text-sm font-semibold text-slate-700">Verification code</label>
                  <input id="signup-otp" required autoFocus autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="••••••" className="form-control mt-2 text-center text-2xl font-bold tracking-[0.45em]" />
                  <p className="mt-2 text-xs text-slate-500">The code expires in 10 minutes.</p>
                  <button disabled={loading || otp.length !== 6} className="mt-6 w-full rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60">{loading ? 'Verifying…' : 'Verify email and create account'}</button>
                </form>
                <div className="mt-5 text-center text-sm text-slate-500">{secondsUntilResend > 0 ? <span>Resend code in {secondsUntilResend}s</span> : <button type="button" disabled={loading} onClick={() => requestCode()} className="font-bold text-indigo-600 hover:text-indigo-800 disabled:opacity-60">Resend verification code</button>}</div>
              </>
            )}
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
