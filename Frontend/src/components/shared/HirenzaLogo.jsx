import { Link } from 'react-router-dom'

export default function HirenzaLogo({ to = '/', light = false, onClick, className = '' }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      aria-label="Hirenza home"
      className={`inline-flex min-w-0 items-center gap-2.5 ${className}`}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true" className="size-10 shrink-0">
        <path d="M12 17A13 13 0 0 1 25 4h15v79a13 13 0 0 1-13 13H12V17Zm47 0A13 13 0 0 1 72 4h15v79a13 13 0 0 1-13 13H59V17Z" fill="#F15A38" />
        <path d="M8 72c12-21 29-28 48-34 12-4 23-13 34-27L83 43c-12 12-27 20-44 25-12 4-22 10-31 20V72Z" fill={light ? '#ffffff' : '#172033'} />
        <path d="m82 10 17-8-7 20-3-8-7-4Z" fill="#F15A38" />
      </svg>
      <span className="flex min-w-0 flex-col leading-none">
        <span className={`text-[1.25rem] font-extrabold tracking-[-0.045em] ${light ? 'text-white' : 'text-slate-950'}`}>
          Hirenza<span className="text-indigo-600">.</span>
        </span>
        <span className={`mt-1 text-[0.58rem] font-semibold tracking-[0.12em] ${light ? 'text-slate-300' : 'text-slate-500'}`}>
          FIND. APPLY. GROW.
        </span>
      </span>
    </Link>
  )
}
