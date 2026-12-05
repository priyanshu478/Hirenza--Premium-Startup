export default function FilterCard({ filters, onChange, onApply, onClear }) {
  return (
    <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5 lg:sticky lg:top-24">
      <h2 className="text-sm font-bold text-slate-900">Refine your search</h2>
      <label className="mt-5 block text-sm font-semibold text-slate-700" htmlFor="job-type">Work type</label>
      <select id="job-type" value={filters.jobType} onChange={(event) => onChange('jobType', event.target.value)} className="form-control">
        <option value="">All types</option><option value="full-time">Full-time</option><option value="part-time">Part-time</option><option value="contract">Contract</option><option value="internship">Internship</option>
      </select>
      <fieldset className="mt-5">
        <legend className="text-sm font-semibold text-slate-700">Annual salary (₹)</legend>
        <div className="mt-1 grid grid-cols-2 gap-2">
          <input type="number" min="0" value={filters.minSalary} onChange={(event) => onChange('minSalary', event.target.value)} placeholder="Min" aria-label="Minimum annual salary" className="form-control" />
          <input type="number" min="0" value={filters.maxSalary} onChange={(event) => onChange('maxSalary', event.target.value)} placeholder="Max" aria-label="Maximum annual salary" className="form-control" />
        </div>
      </fieldset>
      <fieldset className="mt-5">
        <legend className="text-sm font-semibold text-slate-700">Experience (years)</legend>
        <div className="mt-1 grid grid-cols-2 gap-2">
          <input type="number" min="0" value={filters.minExperience} onChange={(event) => onChange('minExperience', event.target.value)} placeholder="Min" aria-label="Minimum experience" className="form-control" />
          <input type="number" min="0" value={filters.maxExperience} onChange={(event) => onChange('maxExperience', event.target.value)} placeholder="Max" aria-label="Maximum experience" className="form-control" />
        </div>
      </fieldset>
      <label className="mt-5 block text-sm font-semibold text-slate-700" htmlFor="job-sort">Sort by</label>
      <select id="job-sort" value={filters.sort} onChange={(event) => onChange('sort', event.target.value)} className="form-control">
        <option value="latest">Latest</option><option value="oldest">Oldest</option><option value="salary-desc">Highest salary</option><option value="salary-asc">Lowest salary</option>
      </select>
      <div className="mt-6 grid grid-cols-2 gap-2">
        <button type="button" onClick={onApply} className="rounded-xl bg-indigo-600 px-3 py-3 text-sm font-bold text-white transition hover:bg-indigo-700">Apply filters</button>
        <button type="button" onClick={onClear} className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900">Clear all</button>
      </div>
    </aside>
  )
}
