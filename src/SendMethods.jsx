import { useEffect, useRef, useState } from 'react'
import { Check, ExternalLink, MapPin, Phone } from 'lucide-react'
import { PHOTOS } from './photos.js'
import { SEND_METHODS, mapLink, telLink } from './data.js'
import { TEXT } from './text.js'
import { PAGES } from './pagesText.js'
import { btn, Button } from './ui.jsx'
import bykea from './images/logos/bykea.svg'
import indrive from './images/logos/indrive.svg'
import yango from './images/logos/yango.png'

// Official logos, unchanged, from each company's own website.
const LOGOS = { bykea, indrive, yango }
const PICTURES = { ngo: PHOTOS.rider, self: PHOTOS.map }

const Step = ({ n, title, children }) => (
  <li className="flex gap-3">
    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-800 font-bold text-white" aria-hidden>{n}</span>
    <div className="min-w-0 flex-1 space-y-2"><p className="pt-0.5 font-bold text-slate-900">{title}</p>{children}</div>
  </li>
)

// All the ways to send one donation. Picking one shows only the steps for it.
export default function SendMethods({ lang, d, onMethod }) {
  const [picked, setPicked] = useState(null)
  const [copied, setCopied] = useState(null)
  const panel = useRef(null)
  const t = TEXT[lang], s = PAGES[lang].send
  // Food that is too old goes to animal feed, so NGOs and ride apps are not offered.
  const methods = d.compost ? SEND_METHODS.filter((m) => m.id === 'self') : SEND_METHODS
  const method = methods.find((m) => m.id === picked)
  const to = `${d.hub.name}, ${d.hub.address ?? d.hub.area}, Karachi`

  useEffect(() => { if (picked) panel.current.scrollIntoView({ block: window.innerWidth < 1024 ? 'start' : 'nearest' }) }, [picked])

  const steps = method && [
    d.hub.phone && [method.id === 'ngo' ? s.askRider : t.rideCall,
      <a href={telLink(d.hub.phone)} className={`${btn.base} ${btn.soft} min-h-12 w-full`}><Phone size={19} className="shrink-0" aria-hidden /> <bdi dir="ltr">{d.hub.phone}</bdi></a>],
    method.url && [s.bookIn(s.methods[method.id][0]), (
      <>
        {/* Opening the app also copies the drop-off address, so it can be pasted there. */}
        <a href={method.url} target="_blank" rel="noreferrer" onClick={() => navigator.clipboard.writeText(to).then(() => setCopied(true), () => setCopied(false))} className={`${btn.base} ${btn.soft} min-h-12 w-full`}>{t.open(s.methods[method.id][0])} <ExternalLink size={18} aria-hidden /></a>
        <p role="status" className="font-semibold text-emerald-900 empty:hidden">{copied === true ? t.copied : copied === false ? t.copyFail : ''}</p>
        <p className="text-sm text-slate-600">{t.rideSize}</p>
      </>
    )],
    method.id === 'self' && !d.compost && [s.goThere,
      <a href={mapLink(d.hub)} target="_blank" rel="noreferrer" className={`${btn.base} ${btn.soft} min-h-12 w-full`}><MapPin size={19} aria-hidden /> {t.map}</a>],
    [s.tellUs, <Button className="min-h-14 w-full text-lg" onClick={() => onMethod(d.id, method.id)}><Check size={20} aria-hidden /> {s.done[method.id] ?? t.booked}</Button>],
  ].filter(Boolean)

  return (
    <div className="space-y-4 text-start">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-3">
        {methods.map(({ id }) => {
          const [name, text, cost] = s.methods[id], on = picked === id
          return (
            <button key={id} type="button" aria-pressed={on} onClick={() => { setPicked(id); setCopied(null) }}
              className={`flex items-start gap-3 rounded-xl p-4 text-start transition ${on ? 'bg-emerald-50 ring-2 ring-inset ring-emerald-700' : 'bg-white ring-1 ring-inset ring-slate-300 hover:ring-emerald-500'}`}>
              {LOGOS[id]
                ? <img src={LOGOS[id]} alt="" width="56" height="56" className={`size-14 shrink-0 object-contain ${id === 'bykea' ? 'rounded-xl bg-white p-1 ring-1 ring-inset ring-slate-200' : ''}`} />
                : <img src={PICTURES[id]} alt="" width="56" height="56" className="size-14 shrink-0 rounded-xl object-cover" />}
              <span className="min-w-0 flex-1">
                <b className="block text-lg text-slate-900">{name}</b>
                <span className="block text-slate-700">{text}</span>
                <span className="mt-1 block text-sm font-bold text-emerald-800">{cost}</span>
              </span>
              {on && <Check size={22} className="shrink-0 text-emerald-800" aria-hidden />}
            </button>
          )
        })}
      </div>
      {!d.compost && <p className="text-sm text-slate-600">{s.logoNote}</p>}

      {method && (
        <section ref={panel} key={picked} aria-label={s.methods[picked][0]} className="animate-rise scroll-mt-24 rounded-xl bg-slate-50 p-4 ring-1 ring-inset ring-slate-200 sm:p-5">
          <h3 className="mb-4 text-lg font-extrabold text-slate-900">{s.howTo(s.methods[picked][0])}</h3>
          <ol className="space-y-5">{steps.map(([title, body], i) => <Step key={title} n={i + 1} title={title}>{body}</Step>)}</ol>
        </section>
      )}
    </div>
  )
}
