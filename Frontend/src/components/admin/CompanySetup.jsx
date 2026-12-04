import { useEffect, useState } from 'react'
import { ArrowLeft, Building2, Globe2, MapPin } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../../lib/api.js'
import { PageContainer } from '../shared/Page.jsx'

export default function CompanySetup() {
  const { id } = useParams()
  const [form, setForm] = useState({ companyName: '', description: '', website: '', location: '' })
  const [logo, setLogo] = useState('')
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    apiRequest(`/company/get/${id}`)
      .then((data) => {
        if (active && data.company) {
          setForm({ companyName: data.company.companyName || '', description: data.company.description || '', website: data.company.website || '', location: data.company.location || '' })
          setLogo(data.company.logo || '')
        }
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  useEffect(() => {
    if (!logoFile) {
      setLogoPreview('')
      return undefined
    }
    const objectUrl = URL.createObjectURL(logoFile)
    setLogoPreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [logoFile])

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    setSaving(true)
    try {
      const data = await apiRequest(`/company/update/${id}`, { method: 'PUT', body: form })
      if (logoFile) {
        const uploaded = await apiRequest(`/company/${id}/logo`, {
          method: 'PUT',
          body: logoFile,
          headers: { 'Content-Type': 'application/octet-stream' },
        })
        setLogo(uploaded.company?.logo || '')
        setLogoFile(null)
      }
      setNotice(data.message || 'Company details saved.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageContainer><div className="h-96 animate-pulse rounded-3xl bg-slate-200" /></PageContainer>
  return <PageContainer className="max-w-3xl"><Link to="/admin/companies" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"><ArrowLeft size={16} /> Back to companies</Link><section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-9"><span className="grid size-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-700"><Building2 size={22} /></span><p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Company profile</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Tell candidates about {form.companyName || 'your company'}</h1><p className="mt-3 leading-7 text-slate-600">A clear profile helps candidates understand your team and the work you do.</p>{error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}{notice && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</p>}
    <form onSubmit={submit} className="mt-7 space-y-5">
      <div className="flex items-center gap-4"><div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-indigo-50 text-2xl font-bold text-indigo-700">{logoPreview || logo ? <img src={logoPreview || logo} alt={`${form.companyName} logo`} className="size-full object-cover" /> : <Building2 size={28} />}</div><label className="block text-sm font-semibold text-slate-700">Company logo <span className="font-normal text-slate-400">(JPG, PNG, WEBP; max 5 MB)</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { const file = event.target.files?.[0]; if (file && file.size <= 5 * 1024 * 1024) { setLogoFile(file); setError('') } else if (file) { setLogoFile(null); setError('Company logo must be 5 MB or smaller.'); event.target.value = '' } }} className="form-control file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-bold file:text-indigo-700" /></label></div>
      <label className="block text-sm font-semibold text-slate-700">Company name<input required value={form.companyName} onChange={(event) => setForm({ ...form, companyName: event.target.value })} className="form-control" /></label><label className="block text-sm font-semibold text-slate-700">About your company<textarea rows="5" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="What does your team do? What makes your workplace special?" className="form-control" /></label><div className="grid gap-5 sm:grid-cols-2"><label className="block text-sm font-semibold text-slate-700"><span className="inline-flex items-center gap-2"><Globe2 size={15} /> Website</span><input type="url" value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} placeholder="https://example.com" className="form-control" /></label><label className="block text-sm font-semibold text-slate-700"><span className="inline-flex items-center gap-2"><MapPin size={15} /> Location</span><input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="City, country or remote" className="form-control" /></label></div><div className="flex justify-end"><button disabled={saving} className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-60">{saving ? 'Saving…' : 'Save company details'}</button></div></form></section></PageContainer>
}
