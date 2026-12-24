import { Utensils } from 'lucide-react'
import biryani from './images/biryani.jpg'
import buffet from './images/buffet.jpg'

export const btn = {
  base: 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-semibold transition active:scale-[.98] disabled:opacity-50 disabled:active:scale-100',
  primary: 'bg-emerald-700 text-white shadow-sm hover:bg-emerald-800',
  soft: 'bg-emerald-50 text-emerald-900 ring-1 ring-inset ring-emerald-200 hover:bg-emerald-100',
  plain: 'bg-white text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50',
}

export const Button = ({ kind = 'primary', className = '', ...props }) => (
  <button type="button" className={`${btn.base} ${btn[kind]} ${className}`} {...props} />
)

export const Card = ({ className = '', ...props }) => (
  <section className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6 ${className}`} {...props} />
)

export const input =
  'min-h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 transition hover:border-slate-400'

export const Field = ({ label, hint, children }) => (
  <label className="block min-w-0">
    <span className="mb-1.5 flex justify-between gap-2 text-sm font-semibold text-slate-700">
      {label}
      {hint && <span className="font-medium text-slate-500">{hint}</span>}
    </span>
    {children}
  </label>
)

export const Breakdown = ({ parts }) => (
  <dl className="space-y-3">
    {parts.map((p) => (
      <div key={p.key}>
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <dt className="min-w-0"><b className="text-slate-900">{p.key}</b> {p.why && <span className="text-slate-600">· {p.why}</span>}</dt>
          <dd className="shrink-0 font-bold tabular-nums text-slate-900">{p.value}<span className="font-medium text-slate-500">/{p.max}</span></dd>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-emerald-600 transition-[width] duration-500" style={{ width: `${(p.value / p.max) * 100}%` }} />
        </div>
      </div>
    ))}
  </dl>
)

// Example photos made with Google Gemini. They do not show real donations.
const EXAMPLES = { biryani, buffet }

// The donor's own photo, an example photo, or a plain icon when there is neither.
export function FoodPicture({ photo, kind, className }) {
  const src = photo ?? EXAMPLES[kind]
  if (src) return <img src={src} alt={photo ? 'Food photo from the donor' : 'Example food photo, made with AI'} className={`object-cover ${className}`} />
  return <span className={`bg-emerald-50 text-emerald-700 ${className}`}><span className="grid size-full place-items-center"><Utensils size={30} aria-hidden /></span></span>
}

// Direction and font for a page shown in the chosen language.
export const langProps = (lang) => ({ lang, dir: lang === 'ur' ? 'rtl' : 'ltr', className: lang === 'ur' ? 'font-urdu' : '' })

export const PageTitle = ({ title, intro }) => (
  <header>
    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{title}</h1>
    <p className="mt-2 max-w-3xl text-lg text-slate-600">{intro}</p>
  </header>
)

// A tick that draws itself.
export const ThankYou = () => (
  <svg viewBox="0 0 160 84" className="mx-auto h-24" aria-hidden>
    <circle cx="80" cy="46" r="30" fill="#ecfdf5" stroke="#047857" strokeWidth="5" pathLength="1" className="draw" />
    <path d="M66 47 76 57 95 36" fill="none" stroke="#047857" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" pathLength="1" className="draw" style={{ animationDelay: '.45s' }} />
  </svg>
)
