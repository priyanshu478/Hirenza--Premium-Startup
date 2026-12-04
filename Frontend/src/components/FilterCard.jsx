export default function FilterCard({ jobType, onJobTypeChange, location, onLocationChange }) {
  return (
    <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5">
      <h2 className="text-sm font-bold text-slate-900">Refine your search</h2>
      <label className="mt-5 block text-sm font-semibold text-slate-700" htmlFor="job-type">Work type</label>
      <select id="job-type" value={jobType} onChange={(event) => onJobTypeChange(event.target.value)} className="form-control">
        <option value="">All types</option><option value="full-time">Full-time</option><option value="part-time">Part-time</option><option value="contract">Contract</option><option value="internship">Internship</option>
      </select>
      <label className="mt-5 block text-sm font-semibold text-slate-700" htmlFor="job-location">Location</label>
      <input id="job-location" value={location} onChange={(event) => onLocationChange(event.target.value)} placeholder="City or remote" className="form-control" />
    </aside>
  )
}
