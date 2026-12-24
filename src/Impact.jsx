import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import logo from './images/logo.png'
import { Award, Printer, X, HeartHandshake, Wind, Truck, Recycle, BadgeCheck } from 'lucide-react'
import { CO2_PER_MEAL, SEED_REROUTED, mealsByDay, mealsByDonor, verificationId, num } from './data.js'
import { Button, Card, input } from './ui.jsx'

// Counts up from the number last seen on this dashboard, even after a role switch.
function CountUp({ value, id, seen }) {
  const from = useRef(seen.current[id] ?? value)
  const [shown, setShown] = useState(from.current)
  useEffect(() => { seen.current[id] = value }, [value, id, seen])
  useEffect(() => {
    const start = from.current, t0 = performance.now()
    if (start === value) return
    if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) { from.current = value; setShown(value); return }
    let raf
    const step = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 900))
      from.current = start + (value - start) * (1 - (1 - p) ** 3)
      setShown(from.current)
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return num(shown)
}

const longDate = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

function Certificate({ venueId, setVenueId, log, now, onClose }) {
  const ref = useRef(null)
  const [blocked, setBlocked] = useState(false)
  useEffect(() => { ref.current.showModal() }, [])
  const donors = mealsByDonor(log).filter((d) => d.meals > 0)
  const { venue, meals } = donors.find((d) => d.venue.id === venueId)

  function print() {
    // Embedded previews block printing, so say so instead of doing nothing.
    if (window.self !== window.top) setBlocked(true)
    else window.print()
  }

  return createPortal(
    <dialog ref={ref} onClose={onClose} aria-labelledby="cert-title" onClick={(e) => { if (e.target === ref.current) ref.current.close() }}
      className="m-auto w-[min(56rem,calc(100vw-1.5rem))] max-w-none overflow-auto rounded-2xl bg-white p-0 text-slate-800 shadow-2xl">
      <div className="no-print flex flex-wrap items-center gap-3 border-b border-slate-200 p-4">
        <select id="cert-venue" aria-label="Certificate venue" className={`${input} flex-1 basis-52`} value={venueId} onChange={(e) => setVenueId(e.target.value)}>
          {donors.map(({ venue: v }) => <option key={v.id} value={v.id}>{v.name}</option>)}
        </select>
        <Button onClick={print}><Printer size={18} aria-hidden /> Print / Save PDF</Button>
        <Button kind="plain" aria-label="Close certificate" className="px-3!" onClick={() => ref.current.close()}><X size={20} aria-hidden /></Button>
        {blocked && <p role="status" className="basis-full text-sm font-semibold text-amber-900">This embedded preview blocks printing. Open the app’s own HTML file in a browser to print or save a PDF.</p>}
      </div>
      <div className="p-3 sm:p-5">
        <div className="border-4 border-double border-emerald-800 px-4 py-8 text-center sm:px-10">
          <p className="flex items-center justify-center gap-2 text-lg font-extrabold text-emerald-900"><img src={logo} alt="" className="size-12" /> KhidmatAI <span lang="ur" className="font-semibold text-emerald-700">خدمت</span></p>
          <h2 id="cert-title" className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Monthly donor impact certificate</h2>
          <p className="mt-6 text-slate-600">Presented to</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-800 sm:text-3xl">{venue.name}</p>
          <p className="text-slate-600">{venue.area === 'Karachi' ? 'Karachi' : `${venue.area}, Karachi`}</p>
          <p className="mx-auto mt-5 max-w-xl">for sending surplus food to people who need it, through verified handovers in the 30 days to {longDate(now)}.</p>
          <dl className="mx-auto mt-7 grid max-w-lg grid-cols-2 divide-x divide-emerald-200 rounded-xl bg-emerald-50 py-5">
            {[['Total meals rescued', num(meals)], ['CO₂ saved', `${num(meals * CO2_PER_MEAL)} kg`]].map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse px-2"><dt className="text-sm text-slate-600">{k}</dt><dd className="text-3xl font-extrabold tabular-nums text-emerald-900 sm:text-4xl">{v}</dd></div>
            ))}
          </dl>
          <dl className="mt-7 flex flex-wrap justify-between gap-4 text-left text-sm">
            <div><dt className="text-slate-600">Verification ID</dt><dd className="flex items-center gap-1.5 font-mono font-bold text-slate-900"><BadgeCheck size={17} className="text-emerald-700" aria-hidden />{verificationId(venueId, meals, now)}</dd></div>
            <div><dt className="text-slate-600">Date issued</dt><dd className="font-bold text-slate-900">{longDate(now)}</dd></div>
          </dl>
          <p className="mt-6 text-sm text-slate-500">Prototype with demo data. Supports CSR reporting; not an official tax document.</p>
        </div>
      </div>
    </dialog>,
    document.body,
  )
}

export default function Impact({ log, active, now, seen }) {
  const [certOpen, setCertOpen] = useState(false)
  const [venueId, setVenueId] = useState('noor')
  const meals = log.reduce((s, x) => s + (x.compost ? 0 : x.meals), 0)
  const rerouted = SEED_REROUTED + log.filter((x) => x.compost).length
  const days = mealsByDay(log, now)
  const venues = mealsByDonor(log).slice(0, 6)
  const maxDay = Math.max(...days.map((d) => d.meals), 1)
  const maxVenue = Math.max(venues[0].meals, 1)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Live impact</h1>
          <p className="mt-2 text-lg text-slate-600">Last 30 days across Karachi. Updates with every delivery.</p>
        </div>
        <Button onClick={() => setCertOpen(true)}><Award size={20} aria-hidden /> CSR / Tax-Proof Certificate</Button>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
        <section className="rounded-2xl bg-emerald-900 p-6 text-white md:col-span-2 lg:col-span-1">
          <h2 className="flex items-center gap-2 font-semibold text-emerald-100"><HeartHandshake size={20} aria-hidden /> Total meals rescued</h2>
          <p className="mt-3 text-6xl font-extrabold tracking-tight sm:text-7xl"><CountUp id="meals" seen={seen} value={meals} /></p>
        </section>
        <Card>
          <h2 className="flex items-center gap-2 font-semibold text-slate-600"><Wind size={20} aria-hidden /> CO₂ prevented</h2>
          <p className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl"><CountUp id="co2" seen={seen} value={meals * CO2_PER_MEAL} /> <span className="text-xl font-bold text-slate-500">kg</span></p>
          <p className="mt-2 text-sm text-slate-600">Meals × {CO2_PER_MEAL} kg</p>
        </Card>
        <Card className="grid grid-cols-2 gap-4">
          <div className="flex flex-col justify-between">
            <h2 className="flex items-start gap-2 text-sm font-semibold text-slate-600"><Truck size={18} className="shrink-0" aria-hidden /> Active pickups</h2>
            <p className="mt-3 text-4xl font-extrabold text-slate-900 sm:text-5xl"><CountUp id="active" seen={seen} value={active} /></p>
          </div>
          <div className="flex flex-col justify-between">
            <h2 className="flex items-start gap-2 text-sm font-semibold text-slate-600"><Recycle size={18} className="shrink-0" aria-hidden /> Rerouted to compost</h2>
            <p className="mt-3 text-4xl font-extrabold text-slate-900 sm:text-5xl"><CountUp id="rerouted" seen={seen} value={rerouted} /></p>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="flex flex-col">
          <h2 className="text-lg font-bold text-slate-900">Meals rescued per day, last 7 days</h2>
          <ul className="mt-6 grid min-h-56 flex-1 grid-cols-7 gap-2 sm:gap-4">
            {days.map((d) => (
              <li key={d.label} className="flex flex-col items-center gap-2 text-sm" title={`${d.label}: ${d.meals} meals`}>
                <div className="flex w-full flex-1 flex-col items-center justify-end border-b border-slate-300">
                  <span className="mb-1 font-bold tabular-nums text-slate-900">{d.meals}</span>
                  <div className={`w-full max-w-10 rounded-t transition-[height] duration-700 ${d.label === 'Today' ? 'bg-emerald-700' : 'bg-emerald-300'}`} style={{ height: `${(d.meals / maxDay) * 82}%` }} />
                </div>
                <span className={d.label === 'Today' ? 'font-bold text-slate-900' : 'text-slate-600'}>{d.label}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="text-lg font-bold text-slate-900">Meals rescued by donor</h2>
          <ul className="mt-5 space-y-4">
            {venues.map(({ venue, meals: m }) => (
              <li key={venue.id} title={`${venue.name}: ${m} meals`}>
                <div className="flex justify-between gap-3"><span className="min-w-0"><b className="font-semibold text-slate-900">{venue.name}</b> <span className="text-sm text-slate-600">{venue.area}</span></span><b className="tabular-nums text-slate-900">{num(m)}</b></div>
                <div className="mt-1.5 h-2.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-600 transition-[width] duration-700" style={{ width: `${(m / maxVenue) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <section aria-label="Food waste in Pakistan" className="grid gap-5 rounded-2xl bg-emerald-50 p-5 ring-1 ring-inset ring-emerald-100 sm:grid-cols-3 sm:p-6">
        {[['36M tons', 'of food wasted in Pakistan every year'], ['40%', 'of it from weddings and events'], ['37%', 'of households are food insecure']].map(([n, t]) => (
          <p key={n} className="text-slate-700"><b className="block text-2xl font-extrabold text-emerald-900">{n}</b>{t}</p>
        ))}
      </section>

      {certOpen && <Certificate venueId={venueId} setVenueId={setVenueId} log={log} now={now} onClose={() => setCertOpen(false)} />}
    </div>
  )
}
