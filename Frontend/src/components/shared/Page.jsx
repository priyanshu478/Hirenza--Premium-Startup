import { Briefcase } from 'lucide-react'

export function PageContainer({ children, className = '' }) {
  return <div className={`mx-auto w-full max-w-7xl px-5 py-10 lg:px-8 lg:py-14 ${className}`}>{children}</div>
}

export function SectionHeading({ eyebrow, title, copy, action }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">{eyebrow}</p>}
        <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
        {copy && <p className="mt-3 text-base leading-7 text-slate-600">{copy}</p>}
      </div>
      {action}
    </div>
  )
}

export function StatusMessage({ children, error = false }) {
  if (!children) return null
  return <div role={error ? 'alert' : 'status'} aria-live="polite" className={`rounded-2xl border px-4 py-3 text-sm ${error ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>{children}</div>
}

export function EmptyState({ icon: Icon = Briefcase, title, copy, action }) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-600"><Icon size={24} /></span>
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{copy}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function Field({ label, className = '', ...props }) {
  return <label className={`block text-sm font-semibold text-slate-700 ${className}`}>{label}<input {...props} className="form-control" /></label>
}
