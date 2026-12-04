import { useState } from 'react'
import { ArrowLeft, Building2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest } from '../../lib/api.js'
import { PageContainer } from '../shared/Page.jsx'

export default function CompanyCreate() {
  const navigate = useNavigate()
  const [companyName, setCompanyName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await apiRequest('/company/register', { method: 'POST', body: { companyName: companyName.trim() } })
      if (!data.company?._id) throw new Error('Company was created, but the server did not return its details.')
      navigate(`/admin/companies/${data.company._id}`, { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return <PageContainer className="max-w-3xl"><Link to="/admin/companies" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"><ArrowLeft size={16} /> Back to companies</Link><section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-9"><span className="grid size-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-700"><Building2 size={22} /></span><p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Company profile</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Register your company</h1><p className="mt-3 leading-7 text-slate-600">Start with your company name. You can add the rest of your details next.</p>{error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}<form onSubmit={submit} className="mt-7"><label className="block text-sm font-semibold text-slate-700">Company name<input required autoFocus value={companyName} onChange={(event) => setCompanyName(event.target.value)} placeholder="e.g. Northstar Labs" className="form-control" /></label><button disabled={loading} className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-60">{loading ? 'Creating…' : 'Create company'}</button></form></section></PageContainer>
}
