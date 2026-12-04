import { useState } from 'react'
import { Briefcase, Eye, EyeOff, Sparkles } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { apiRequest } from '../../lib/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { PageContainer } from '../shared/Page.jsx'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAuth()
  const [form, setForm] = useState({ email: '', password: '', role: 'student' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(location.state?.message || '')

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    setLoading(true)
    try {
      const data = await apiRequest('/user/login', { method: 'POST', body: form })
      if (!data.user) throw new Error('The server did not return an account. Please try again.')
      signIn(data.user)
      const next = location.state?.from || (data.user.role === 'recruiter' ? '/admin/jobs' : '/profile')
      navigate(next, { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageContainer className="max-w-6xl">
      <div className="grid overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl shadow-slate-900/5 lg:grid-cols-[.9fr_1.1fr]">
        <aside className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white lg:flex">
          <div className="absolute -right-32 top-20 size-96 rounded-full bg-indigo-600/30 blur-[90px]" />
          <div className="relative flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-indigo-500"><Briefcase size={19} /></span><span className="text-xl font-extrabold">hirenza<span className="text-indigo-300">.</span></span></div>
          <div className="relative max-w-md"><span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-indigo-100"><Sparkles size={14} />Your next chapter</span><h1 className="text-4xl font-bold leading-tight tracking-tight">Good work deserves a great next step.</h1><p className="mt-4 leading-7 text-slate-300">Sign in to pick up where you left off and move closer to work that matters.</p><div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5"><p className="text-sm leading-6 text-slate-200">“The right opportunity doesn’t just change your job. It changes what you believe is possible.”</p><p className="mt-4 text-xs font-semibold text-slate-400">The Hirenza team</p></div></div>
          <p className="relative text-xs text-slate-400">A more thoughtful way to find meaningful work.</p>
        </aside>
        <div className="p-6 sm:p-10 lg:p-14">
          <div className="mx-auto max-w-md">
            <Link to="/" className="text-sm font-bold text-indigo-600 lg:hidden">← hirenza.</Link>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Welcome back</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Sign in to Hirenza</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Pick up your job search or hiring journey right where you left it.</p>
            {notice && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</p>}
            {error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-700">{error}</p>}
            <form onSubmit={submit} className="mt-7 space-y-5">
              <fieldset><legend className="mb-2 text-sm font-semibold text-slate-700">I’m here as a</legend><div className="grid grid-cols-2 gap-3">{[['student', 'Job seeker'], ['recruiter', 'Recruiter']].map(([value, label]) => <label key={value} className={`cursor-pointer rounded-xl border px-4 py-3 text-center text-sm font-semibold transition ${form.role === value ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-100' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}><input type="radio" name="role" value={value} checked={form.role === value} onChange={update} className="sr-only" />{label}</label>)}</div></fieldset>
              <label className="block text-sm font-semibold text-slate-700">Email address<input required type="email" autoComplete="email" name="email" value={form.email} onChange={update} placeholder="you@example.com" className="form-control" /></label>
              <label className="block text-sm font-semibold text-slate-700">Password<span className="relative mt-2 block"><input required type={showPassword ? 'text' : 'password'} autoComplete="current-password" name="password" value={form.password} onChange={update} placeholder="Enter your password" className="form-control mt-0 pr-12" /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((shown) => !shown)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>
              <button disabled={loading} className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60">{loading ? 'Signing in…' : 'Sign in'}</button>
            </form>
            <p className="mt-6 text-center text-sm text-slate-500">New to Hirenza? <Link to="/signup" className="font-bold text-indigo-600 hover:text-indigo-800">Create an account</Link></p>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
