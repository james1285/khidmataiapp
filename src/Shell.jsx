import { useEffect, useRef } from 'react'
import { ChartColumn, House, Info, Languages, MapPin, Menu, Phone, BookOpen, RotateCcw, Truck, HandHeart, X } from 'lucide-react'
import logo from './images/logo.png'
import { TEXT } from './text.js'
import { PAGES } from './pagesText.js'
import { langProps } from './ui.jsx'

const ICONS = { home: House, give: HandHeart, near: MapPin, rider: Truck, impact: ChartColumn, guide: BookOpen, about: Info, contact: Phone }
export const PAGE_IDS = Object.keys(ICONS)
const APP_PAGES = ['give', 'near', 'rider', 'impact']
const INFO_PAGES = ['guide', 'about', 'contact']

// A real link, so it can also be opened in a new tab.
export const Go = ({ to, go, ...props }) => (
  <a href={`#/${to}`} onClick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); go(to) }} {...props} />
)

const Brand = ({ go }) => (
  <Go to="home" go={go} aria-label="KhidmatAI" className="flex shrink-0 items-center gap-2 text-xl font-extrabold tracking-tight">
    <img src={logo} alt="" className="size-10 shrink-0" /> KhidmatAI <span lang="ur" className="font-semibold text-emerald-300 max-[429px]:hidden lg:max-xl:hidden">خدمت</span>
  </Go>
)

function MenuDrawer({ t, lang, page, go, onClose, onReset }) {
  const ref = useRef(null)
  useEffect(() => { ref.current.showModal() }, [])
  const leave = (id) => { ref.current.close(); go(id) }
  return (
    <dialog ref={ref} onClose={onClose} aria-label={t.menu} {...langProps(lang)} onClick={(e) => { if (e.target === ref.current) ref.current.close() }}
      className={`my-0 me-0 ms-auto h-dvh max-h-none w-[min(20rem,86vw)] max-w-none overflow-y-auto bg-white p-4 text-slate-800 shadow-2xl ${langProps(lang).className}`}>
      <div className="mb-3 flex items-center justify-between">
        <p className="px-3 text-xl font-extrabold text-slate-900">{t.menu}</p>
        <button type="button" aria-label={t.close} onClick={() => ref.current.close()} className="grid size-11 place-items-center rounded-lg hover:bg-slate-100"><X size={24} aria-hidden /></button>
      </div>
      <nav aria-label={t.menu}>
        {PAGE_IDS.map((id) => {
          const Icon = ICONS[id]
          return <Go key={id} to={id} go={leave} aria-current={page === id ? 'page' : undefined} className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-lg font-semibold ${page === id ? 'bg-emerald-50 text-emerald-900' : 'hover:bg-slate-50'}`}><Icon size={22} className="text-emerald-700" aria-hidden /> {t.nav[id][0]}</Go>
        })}
      </nav>
      <button type="button" onClick={() => { ref.current.close(); onReset() }} className="mt-3 flex min-h-12 w-full items-center gap-3 border-t border-slate-200 px-3 pt-3 text-slate-600"><RotateCcw size={20} aria-hidden /> {t.reset}</button>
    </dialog>
  )
}

export function Header({ lang, setLang, page, go, menuOpen, setMenuOpen, onReset }) {
  const t = PAGES[lang]
  const other = lang === 'en' ? 'ur' : 'en'
  return (
    <header className="sticky top-0 z-20 bg-emerald-950 text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Brand go={go} />
        <nav aria-label="Main" className="hidden items-center lg:flex">
          {PAGE_IDS.map((id) => (
            <Go key={id} to={id} go={go} lang={lang} aria-current={page === id ? 'page' : undefined}
              className={`flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 font-semibold transition xl:px-2.5 xl:text-[.95rem] ${lang === 'ur' ? 'font-urdu' : ''} ${page === id ? 'bg-white text-emerald-950' : 'text-emerald-100 hover:bg-emerald-800'}`}>
              <span className="xl:hidden">{t.nav[id][1]}</span><span className="hidden xl:inline">{t.nav[id][0]}</span>
            </Go>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" lang={other} onClick={() => setLang(other)} className="flex min-h-11 items-center gap-2 rounded-lg px-3 font-semibold ring-1 ring-inset ring-emerald-700 transition hover:bg-emerald-800"><Languages size={18} className="max-[359px]:hidden" aria-hidden /> {TEXT[lang].other}</button>
          <button type="button" aria-label={t.menu} aria-haspopup="dialog" onClick={() => setMenuOpen(true)} className="grid size-11 place-items-center rounded-lg transition hover:bg-emerald-800 lg:hidden"><Menu size={26} aria-hidden /></button>
        </div>
      </div>
      {menuOpen && <MenuDrawer t={t} lang={lang} page={page} go={go} onClose={() => setMenuOpen(false)} onReset={onReset} />}
    </header>
  )
}

// The main pages, within reach of the thumb on phones and tablets.
export function BottomBar({ lang, page, go }) {
  const t = PAGES[lang]
  return (
    <nav aria-label="Quick menu" className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="mx-auto grid max-w-2xl grid-cols-5">
        {['home', ...APP_PAGES].map((id) => {
          const Icon = ICONS[id]
          return (
            <Go key={id} to={id} go={go} lang={lang} aria-current={page === id ? 'page' : undefined} className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm font-semibold ${lang === 'ur' ? 'font-urdu' : ''} ${page === id ? 'text-emerald-800' : 'text-slate-600'}`}>
              <span className={`rounded-full px-4 py-0.5 ${page === id ? 'bg-emerald-100' : ''}`}><Icon size={22} aria-hidden /></span>{t.nav[id][1]}
            </Go>
          )
        })}
      </div>
    </nav>
  )
}

export function Footer({ lang, go, onReset }) {
  const t = PAGES[lang]
  return (
    <footer className="mt-10 bg-emerald-950 pb-24 text-emerald-100 lg:pb-8">
      <div {...langProps(lang)} className={`mx-auto max-w-7xl px-4 pt-10 sm:px-6 ${langProps(lang).className}`}>
        <div className="grid grid-cols-2 gap-8 md:grid-cols-[2fr_1fr_1fr]">
          <div className="col-span-2 text-white md:col-span-1"><Brand go={go} /><p className="mt-3 max-w-sm text-emerald-100">{t.tagline}</p></div>
          {[[t.useApp, APP_PAGES], [t.learn, INFO_PAGES]].map(([title, ids]) => (
            <nav key={title} aria-label={title}>
              <h2 className="font-bold text-white">{title}</h2>
              <ul className="mt-2">{ids.map((id) => <li key={id}><Go to={id} go={go} className="inline-flex min-h-10 items-center hover:text-white hover:underline">{t.nav[id][0]}</Go></li>)}</ul>
            </nav>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-start justify-between gap-4 border-t border-emerald-800 pt-5 text-sm">
          <p className="max-w-3xl">{t.footNote}</p>
          <button type="button" onClick={onReset} className="flex min-h-10 items-center gap-2 font-semibold hover:text-white"><RotateCcw size={16} aria-hidden /> {t.reset}</button>
        </div>
      </div>
    </footer>
  )
}
