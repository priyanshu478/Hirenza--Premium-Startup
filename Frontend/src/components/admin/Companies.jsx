import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { apiRequest } from '../../lib/api.js'
import CompaniesTable from './CompaniesTable.jsx'
import { PageContainer, StatusMessage } from '../shared/Page.jsx'

export default function Companies() {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/company/get')
      .then((data) => { if (active) setCompanies(data.companies || []) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return <PageContainer><div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Employer workspace</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Your companies</h1><p className="mt-2 text-slate-600">Manage the profiles candidates see when they explore your roles.</p></div><Link to="/admin/companies/create" className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-500"><Plus size={17} /> Add company</Link></div>
    {error && <div className="mb-5"><StatusMessage error>{error}</StatusMessage></div>}
    {loading ? <div className="h-52 animate-pulse rounded-3xl bg-slate-200" /> : <CompaniesTable companies={companies} />}
  </PageContainer>
}
