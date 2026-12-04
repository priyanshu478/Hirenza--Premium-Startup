import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <Link to="/" className="font-extrabold tracking-tight text-slate-900">hirenza<span className="text-indigo-600">.</span></Link>
        <p>Helping good people find meaningful work.</p>
        <p>© {new Date().getFullYear()} Hirenza</p>
      </div>
    </footer>
  )
}
