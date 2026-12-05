import { ArrowRight, Braces, Megaphone, Palette, PanelsTopLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const categories = [
  { name: 'Engineering', copy: 'Build what matters', icon: Braces, tone: 'bg-orange-50 text-orange-700' },
  { name: 'Design', copy: 'Shape better experiences', icon: Palette, tone: 'bg-rose-50 text-rose-700' },
  { name: 'Product', copy: 'Turn ideas into impact', icon: PanelsTopLeft, tone: 'bg-amber-50 text-amber-700' },
  { name: 'Marketing', copy: 'Help great work get seen', icon: Megaphone, tone: 'bg-emerald-50 text-emerald-700' },
]

export default function CategoryCarousel() {
  const navigate = useNavigate()

  return (
    <section className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-16">
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Explore your path</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Where could your skills take you?</h2>
        <p className="mt-3 leading-7 text-slate-600">Start with a field you love. Your next opportunity might be closer than you think.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map(({ name, copy, icon: Icon, tone }) => (
          <button
            key={name}
            type="button"
            onClick={() => navigate(`/jobs?search=${encodeURIComponent(name)}`)}
            className="group flex min-h-[264px] w-full flex-col items-start rounded-[1.75rem] border border-slate-200 bg-white p-7 text-left transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-900/5"
          >
            <span className={`grid size-14 place-items-center rounded-2xl ${tone}`}>
              <Icon size={25} strokeWidth={2} aria-hidden="true" />
            </span>
            <h3 className="mt-6 text-lg font-bold text-slate-950">{name}</h3>
            <p className="mt-1 text-sm text-slate-500">{copy}</p>
            <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-bold text-indigo-600">
              Explore roles <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
