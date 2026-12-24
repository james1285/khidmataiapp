import { useEffect, useRef, useState } from 'react'
import {
  Building2, UtensilsCrossed, Factory, House, Store, HandHeart, Camera, Mic, Send, ArrowRight, ArrowLeft, Check, Minus, Plus,
  Thermometer, Flame, Snowflake, Leaf, Clock, TriangleAlert,
} from 'lucide-react'
import {
  DONOR_TYPES, SAMPLES, VOICE, STORAGE, COMPOST_SITES, HOUR, areaByName, donorPlace, venueById, rankHubs, nearest, safetyOf, safeHoursOf, priorityOf, etaMinutes, splitFoods, toggleFood,
} from './data.js'
import { Button, Card, Field, input, Breakdown, FoodPicture, PageTitle, ThankYou, langProps } from './ui.jsx'
import PlacePicker from './PlacePicker.jsx'
import { shrinkPhoto, scanPhoto, isLive } from './scan.js'
import SendMethods from './SendMethods.jsx'
import { PAGES } from './pagesText.js'
import { TEXT, COOKED, foodNames } from './text.js'

const TYPE_ICONS = { Home: House, Restaurant: UtensilsCrossed, 'Banquet Hall': Building2, 'Factory Cafeteria': Factory, 'Shop / Bakery': Store, Other: HandHeart }
const STORAGE_ICONS = { room: Thermometer, hot: Flame, fridge: Snowflake }
const PEOPLE = [5, 10, 25, 50, 100, 200]
const NGOS_SHOWN = 3
const SAMPLE_MS = 2200

const NO_FOOD = { foodType: '', servings: 0, tags: [], art: null, photo: null, spoiled: false }
const EMPTY = { ...NO_FOOD, cooked: null, preppedAt: null, storage: 'room', donorType: 'Home', name: '', areaId: '', spot: null, address: '', phone: '', hubId: null }

function exampleForm(s) {
  const venue = venueById(s.venueId)
  return {
    ...EMPTY, foodType: s.foodType, servings: s.servings, tags: s.tags, art: s.art ?? 'biryani', storage: s.storage,
    preppedAt: Date.now() - s.preppedHoursAgo * HOUR, cooked: COOKED.find((h) => h >= s.preppedHoursAgo),
    donorType: venue.source, name: venue.name, areaId: areaByName(venue.area).id, address: 'Main gate',
  }
}

// One big button in a group where a single answer is chosen.
const Choice = ({ on, className = '', ...props }) => (
  <button type="button" aria-pressed={on}
    className={`flex min-h-14 min-w-0 items-center justify-center gap-2 rounded-xl px-3 py-2 text-center font-semibold ring-inset transition active:scale-[.98] ${on ? 'bg-emerald-800 text-white ring-2 ring-emerald-800' : 'bg-white text-slate-800 ring-1 ring-slate-300 hover:bg-emerald-50 hover:ring-emerald-400'} ${className}`}
    {...props} />
)

const Question = ({ label, help, children }) => (
  <fieldset className="min-w-0">
    <legend className="mb-3 text-lg font-bold text-slate-900">{label} {help && <span className="text-base font-medium text-slate-600">{help}</span>}</legend>
    {children}
  </fieldset>
)

function SafetyNote({ t, hours, spoiled }) {
  const level = safetyOf(hours).level
  const [Icon, cls] = { green: [Leaf, 'bg-emerald-50 text-emerald-950 ring-emerald-300'], yellow: [Clock, 'bg-amber-50 text-amber-950 ring-amber-300'], red: [TriangleAlert, 'bg-red-50 text-red-900 ring-red-300'] }[level]
  return (
    <p role="status" className={`flex gap-3 rounded-xl p-4 font-semibold ring-1 ring-inset ${cls}`}>
      <Icon size={22} className="mt-0.5 shrink-0" aria-hidden />
      {spoiled ? t.aiSpoiled : level === 'red' ? t.unsafe : level === 'yellow' ? t.hurry(t.time(hours)) : t.safe(t.time(hours))}
    </p>
  )
}

export default function Donor({ lang, now, donations, mine, onBroadcast, onMethod, onOpen }) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(EMPTY)
  const [result, setResult] = useState(null) // { from: 'gemini' | 'sample' | 'voice' | 'error', ... }
  const [busy, setBusy] = useState(null) // null, 'photo' or 'voice'
  const [heard, setHeard] = useState('')
  const [live, setLive] = useState(false)
  const [need, setNeed] = useState(null)
  const [sentId, setSentId] = useState(null)
  const [allNgos, setAllNgos] = useState(false)
  const file = useRef(null)
  const heading = useRef(null)
  const moved = useRef(false)
  const timers = useRef([])
  const request = useRef(null)
  const t = TEXT[lang]

  // Cancels whatever is running, so only the newest scan can fill the form.
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; request.current?.abort() }
  useEffect(() => stop, [])
  useEffect(() => { isLive().then(setLive) }, [])
  useEffect(() => {
    if (!moved.current) return
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [step, sentId])

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  const set = (patch) => { setNeed(null); setForm((f) => ({ ...f, ...patch })) }
  const goTo = (n) => { moved.current = true; setNeed(null); setStep(n) }
  const toggle = (tag) => set({ tags: form.tags.includes(tag) ? form.tags.filter((x) => x !== tag) : [...form.tags, tag] })

  function runExample(sample) {
    stop()
    setResult(null)
    set({ photo: null, art: sample.art })
    setBusy('photo')
    later(() => { setBusy(null); setForm(exampleForm(sample)); setResult({ from: 'sample' }); goTo(5) }, SAMPLE_MS)
  }

  function runVoice() {
    stop()
    setResult(null)
    setBusy('voice')
    const words = VOICE.transcript.split(' ')
    words.forEach((_, i) => later(() => setHeard(words.slice(0, i + 1).join(' ')), 300 + i * 180))
    later(() => { setBusy(null); setHeard(''); setForm(exampleForm(VOICE.fill)); setResult({ from: 'voice' }); goTo(5) }, 1200 + words.length * 180)
  }

  // A new photo clears old food details. Nothing is filled in unless Gemini answers.
  // The donor can keep going meanwhile, and what they typed is never replaced.
  async function onFile(f) {
    if (!f) return
    stop()
    const scan = (request.current = new AbortController())
    setResult(null)
    setBusy('photo')
    set({ ...NO_FOOD, cooked: null, preppedAt: null })
    let next, found
    try {
      const photo = await shrinkPhoto(f)
      if (scan.signal.aborted) return
      set({ photo })
      const r = await scanPhoto(photo, scan.signal)
      if (r.isFood) {
        found = r
        next = { from: 'gemini', ...r }
      } else next = { from: 'error', code: 'no_food' }
    } catch (e) {
      next = { from: 'error', code: e.code }
    }
    if (scan.signal.aborted) return
    if (found) setForm((f) => ({ ...f, foodType: f.foodType.trim() ? f.foodType : found.foodType, servings: f.servings || found.servings, tags: [...new Set([...f.tags, ...found.tags])], spoiled: found.spoilage }))
    if (found) setNeed(null)
    setResult(next)
    setBusy(null)
  }

  const hours = safeHoursOf(form, now)
  const unsafe = safetyOf(hours).level === 'red' // goes to animal feed, so no NGO is chosen
  const missing = {
    1: !form.foodType.trim() ? 'food' : form.servings < 1 ? 'people' : null,
    2: form.preppedAt == null && !form.spoiled ? 'cooked' : null,
    3: form.donorType !== 'Home' && !form.name.trim() ? 'name' : !form.areaId ? 'area' : !form.address.trim() ? 'address' : null,
  }

  function next() {
    if (step < 5) return missing[step] ? setNeed(missing[step]) : goTo(step === 3 && unsafe ? 5 : step + 1)
    const gap = [1, 2, 3].find((n) => missing[n])
    if (gap) { goTo(gap); setNeed(missing[gap]); return }
    moved.current = true
    setSentId(onBroadcast(form))
  }

  function restart() {
    stop()
    moved.current = true
    // Place details stay, so regular donors only answer about the new food.
    setForm((f) => ({ ...f, ...NO_FOOD, cooked: null, preppedAt: null, storage: 'room', hubId: null }))
    setAllNgos(false)
    setResult(null)
    setNeed(null)
    setSentId(null)
    setStep(1)
  }

  const sent = mine.find((d) => d.id === sentId)
  const NextIcon = lang === 'ur' ? ArrowLeft : ArrowRight
  const BackIcon = lang === 'ur' ? ArrowRight : ArrowLeft

  let review = null
  if (step >= 4 && !sent && ![1, 2, 3].some((n) => missing[n])) {
    const place = donorPlace(form)
    const ngos = rankHubs(place, form.servings, donations)
    const chosen = Math.max(0, ngos.findIndex((x) => x.site.id === form.hubId))
    const { site: dest, km } = unsafe ? nearest(place, COMPOST_SITES) : ngos[chosen]
    review = { place, ngos, dest, km, showAll: allNgos || chosen >= NGOS_SHOWN, priority: priorityOf({ hours, servings: form.servings, km }) }
  }

  return (
    <div {...langProps(lang)} className={`mx-auto max-w-2xl space-y-6 lg:max-w-none ${langProps(lang).className}`}>
      <PageTitle title={t.title} intro={t.intro} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_23rem]">

      {sent ? (
        <Card className="animate-rise text-center">
          <ThankYou />
          <h2 ref={heading} tabIndex={-1} className="mt-3 text-2xl font-extrabold text-slate-900 outline-none sm:text-3xl">{t.doneTitle}</h2>
          {!sent.compost && <p className="mt-2 text-lg font-semibold text-emerald-900">{t.fed(sent.servings)}</p>}
          <p className="mt-2 text-slate-700">{t.goesTo}: <b>{sent.hub.name}, {sent.hub.area}</b></p>
          <div className="mt-6 rounded-xl bg-emerald-950 p-6 text-white">
            <p className="font-semibold text-emerald-100">{t.code}</p>
            <p dir="ltr" data-testid="otp" className="my-2 text-6xl font-extrabold tracking-[.2em] tabular-nums">{sent.otp}</p>
            <p>{t.codeHelp}</p>
          </div>
          <div className="mt-7 border-t border-slate-200 pt-6 text-start">
            {sent.status === 'open' ? (
              <>
                <h3 className="text-xl font-extrabold text-slate-900">{PAGES[lang].send.choose}</h3>
                <p className="mt-1 mb-4 text-slate-700">{t.rideHelp}</p>
                <SendMethods key={sent.id} lang={lang} d={sent} onMethod={onMethod} />
              </>
            ) : (
              <p role="status" className="rounded-xl bg-emerald-50 p-4 font-semibold text-emerald-950 ring-1 ring-inset ring-emerald-300">{PAGES[lang].send.chosen}: {PAGES[lang].send.methods[sent.method][0]}. {sent.method === 'ngo' ? t.codeHelp : t.rideDone}</p>
            )}
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Button className="min-h-14 text-lg" onClick={restart}><Plus size={20} aria-hidden /> {t.another}</Button>
            <Button kind="plain" className="min-h-14 text-lg" onClick={() => onOpen(sent.id)}>{t.rider}</Button>
          </div>
          <p className="mt-4 text-sm font-semibold text-slate-600">{t.demo}</p>
        </Card>
      ) : (
        <Card>
          <p className="mb-2 font-semibold text-emerald-900 sm:hidden">{t.stepOf(step)}: {t.steps[step]}</p>
          <ol className="grid grid-cols-5 gap-2" aria-label={t.stepOf(step)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <li key={n} aria-current={n === step ? 'step' : undefined} className={`text-sm font-semibold ${n <= step ? 'text-emerald-900' : 'text-slate-500'}`}>
                <span className={`mb-1.5 block h-2 rounded-full transition-colors max-sm:mb-0 ${n <= step ? 'bg-emerald-600' : 'bg-slate-200'}`} />
                <span className="max-sm:sr-only">{t.steps[n]}</span>
              </li>
            ))}
          </ol>

          <form key={step} className="animate-rise mt-6 space-y-7" onSubmit={(e) => { e.preventDefault(); next() }} noValidate>
            <h2 ref={heading} tabIndex={-1} className="text-2xl font-extrabold text-slate-900 outline-none sm:text-3xl">
              {[t.foodTitle, t.freshTitle, t.placeTitle, t.ngoTitle, t.sendTitle][step - 1]}
            </h2>

            {step === 1 && (
              <>
                <div>
                  <input ref={file} id="photo" type="file" accept="image/*" className="hidden" onChange={(e) => { onFile(e.target.files[0]); e.target.value = '' }} />
                  {(form.photo || busy === 'photo') && (
                    <div className="relative mb-3 h-56 overflow-hidden rounded-xl bg-emerald-950">
                      <FoodPicture photo={form.photo} kind={form.art} className="h-full w-full" />
                      {busy === 'photo' && (
                        <div className="absolute inset-0 bg-emerald-950/45">
                          <div className="animate-scan absolute inset-x-0 h-[3px] bg-emerald-300 shadow-[0_0_24px_8px_rgb(110_231_183/.6)]" />
                          <p role="status" className="absolute inset-x-0 bottom-0 bg-emerald-950/85 p-3 text-center font-semibold text-white">{t.scanning}</p>
                        </div>
                      )}
                    </div>
                  )}
                  <Button kind={form.photo ? 'plain' : 'primary'} disabled={!!busy} className="min-h-20 w-full flex-col gap-1! text-xl" onClick={() => file.current.click()}
                    onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (!busy) onFile(e.dataTransfer.files[0]) }}>
                    <span className="flex items-center gap-3"><Camera size={28} aria-hidden /> {form.photo ? t.again : t.photo}</span>
                    {!form.photo && live && <span className="text-sm font-medium text-emerald-100">{t.photoHelp}</span>}
                  </Button>
                  {!live && !result && <p className="mt-2 text-center text-sm text-slate-600">{t.photoOff}</p>}
                  <div role="status">
                    {result?.from === 'gemini' && (
                      <p className={`mt-3 rounded-xl p-4 font-semibold ring-1 ring-inset ${result.spoilage ? 'bg-red-50 text-red-900 ring-red-300' : 'bg-emerald-50 text-emerald-950 ring-emerald-300'}`}>
                        {result.spoilage ? t.aiSpoiled : t.aiSays(result.servingsLow, result.servingsHigh)}
                      </p>
                    )}
                    {result?.from === 'error' && (
                      <p className="mt-3 rounded-xl bg-amber-50 p-4 font-semibold text-amber-950 ring-1 ring-inset ring-amber-300">
                        {result.code === 'no_food' ? t.noFood : `${t.errors[result.code] ?? t.errors.failed} ${t.useButtons}`}
                      </p>
                    )}
                  </div>
                </div>

                <div className={busy === 'voice' ? 'pointer-events-none space-y-7 opacity-40' : 'space-y-7'} inert={busy === 'voice'}>
                  <Question label={t.orPick} help={t.pickMany}>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {Object.entries(t.foods).map(([id, label]) => { const on = splitFoods(form.foodType).includes(id); return <Choice key={id} on={on} onClick={() => set({ foodType: toggleFood(form.foodType, id) })}>{on && <Check size={19} className="shrink-0" aria-hidden />}{label}</Choice> })}
                    </div>
                    <div className="mt-3"><Field label={t.foodName}><input id="food" className={`${input} min-h-12`} maxLength={100} value={form.foodType} onChange={(e) => set({ foodType: e.target.value })} /></Field></div>
                  </Question>

                  <Question label={t.people} help={t.peopleHelp}>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {PEOPLE.map((n) => <Choice key={n} on={form.servings === n} onClick={() => set({ servings: n })}>{n}</Choice>)}
                    </div>
                    <div dir="ltr" className="mt-3 flex gap-2">
                      <Button kind="plain" aria-label={t.fewer} className="w-14 px-0!" onClick={() => set({ servings: Math.max(0, form.servings - 1) })}><Minus size={22} aria-hidden /></Button>
                      <input id="servings" aria-label={t.people} type="number" inputMode="numeric" min="1" max="2000" placeholder="0" value={form.servings || ''}
                        onChange={(e) => set({ servings: Math.min(2000, Math.max(0, Math.floor(+e.target.value || 0))) })} className={`${input} min-h-14 text-center text-xl! font-bold`} />
                      <Button kind="plain" aria-label={t.more} className="w-14 px-0!" onClick={() => set({ servings: Math.min(2000, form.servings + 1) })}><Plus size={22} aria-hidden /></Button>
                    </div>
                  </Question>

                  <Choice on={form.tags.includes('Halal')} className="w-full justify-start!" onClick={() => toggle('Halal')}>
                    <span className={`grid size-7 shrink-0 place-items-center rounded-md ${form.tags.includes('Halal') ? 'bg-white text-emerald-800' : 'ring-2 ring-inset ring-slate-400'}`}>{form.tags.includes('Halal') && <Check size={20} aria-hidden />}</span>
                    {t.halal}
                  </Choice>

                  <details>
                    <summary className="py-2 font-semibold text-emerald-900">{t.extra}</summary>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {Object.entries(t.tags).map(([id, label]) => <Choice key={id} on={form.tags.includes(id)} className="min-h-11!" onClick={() => toggle(id)}>{label}</Choice>)}
                    </div>
                  </details>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <Question label={t.when} help={splitFoods(form.foodType).length > 1 ? t.oldest : ''}>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {COOKED.map((h) => <Choice key={h} on={form.cooked === h} onClick={() => set({ cooked: h, preppedAt: Date.now() - h * HOUR })}>{t.cooked[h]}</Choice>)}
                  </div>
                </Question>
                <Question label={t.kept}>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {STORAGE.map(({ id }) => { const Icon = STORAGE_ICONS[id]; return <Choice key={id} on={form.storage === id} onClick={() => set({ storage: id })}><Icon size={22} className="shrink-0" aria-hidden /> {t.storage[id]}</Choice> })}
                  </div>
                </Question>
                {(form.preppedAt != null || form.spoiled) && <SafetyNote t={t} hours={hours} spoiled={form.spoiled} />}
              </>
            )}

            {step === 3 && (
              <>
                <Question label={t.who}>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {DONOR_TYPES.map((id) => { const Icon = TYPE_ICONS[id]; return <Choice key={id} on={form.donorType === id} className="min-h-20 flex-col" onClick={() => set({ donorType: id, name: '' })}><Icon size={26} aria-hidden /> {t.types[id]}</Choice> })}
                  </div>
                </Question>
                <Field label={form.donorType === 'Home' ? t.homeName : t.name}><input id="name" autoComplete={form.donorType === 'Home' ? 'name' : 'organization'} maxLength={50} className={`${input} min-h-12`} value={form.name} onChange={(e) => set({ name: e.target.value })} /></Field>
                <PlacePicker t={t} id="area" kind="soft" areaId={form.areaId} spot={form.spot} onChange={(place) => set({ ...place, hubId: null })} />
                <Field label={t.address}><input id="address" autoComplete="street-address" maxLength={120} placeholder={t.addressHint} className={`${input} min-h-12`} value={form.address} onChange={(e) => set({ address: e.target.value })} /></Field>
                <div>
                  <Field label={t.phone}><input id="phone" type="tel" dir="ltr" autoComplete="tel" maxLength={20} className={`${input} min-h-12`} value={form.phone} onChange={(e) => set({ phone: e.target.value.replace(/[^\d+ -]/g, '') })} /></Field>
                  <p className="mt-1.5 text-sm text-slate-600">{t.phoneHelp}</p>
                </div>
              </>
            )}

            {step === 4 && review && (
              <>
                <p className="-mt-4 text-lg text-slate-700">{t.ngoHelp}</p>
                <div className="space-y-3">
                  {review.ngos.slice(0, review.showAll ? undefined : NGOS_SHOWN).map(({ site, km, fits }, i) => {
                    const on = site.id === review.dest.id
                    return (
                      <Choice key={site.id} on={on} className="w-full justify-between! gap-4! p-4! text-start!" onClick={() => set({ hubId: site.id })}>
                        <span className="min-w-0">
                          <bdi className="block text-lg font-bold">{site.name}, {site.area}</bdi>
                          <span className="block font-medium">{t.km(km, etaMinutes(km))}</span>
                          {(!fits || i === 0) && <span className={`mt-1.5 inline-block rounded-md px-2 py-0.5 text-sm font-bold ${fits ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-950'}`}>{fits ? t.best : t.maybeFull}</span>}
                        </span>
                        <span className={`grid size-8 shrink-0 place-items-center rounded-full ${on ? 'bg-white text-emerald-800' : 'ring-2 ring-inset ring-slate-400'}`}>{on && <Check size={22} aria-hidden />}</span>
                      </Choice>
                    )
                  })}
                </div>
                {!review.showAll && <Button kind="soft" className="min-h-12 w-full" onClick={() => setAllNgos(true)}>{t.showAll}</Button>}
              </>
            )}

            {step === 5 && review && (
              <>
                {(result?.from === 'sample' || result?.from === 'voice') && (
                  <p className="rounded-xl bg-slate-100 p-3 text-slate-700">{result.from === 'voice' && <b dir="ltr" className="block">“{VOICE.transcript}”</b>}{t.sampleNote}</p>
                )}
                <dl className="space-y-3">
                  {[
                    [1, t.sFood, <>{foodNames(t, form.foodType)}{t.comma}{t.feeds(form.servings)}</>],
                    [2, t.sFresh, form.spoiled ? t.storage[form.storage] : <>{t.cooked[form.cooked]}. {t.storage[form.storage]}</>],
                    [3, t.sPlace, <>{form.name.trim() || t.types[form.donorType]}, {review.place.area}. {form.address}</>],
                    [unsafe ? null : 4, t.sNgo, <><bdi>{review.dest.name}, {review.dest.area}</bdi><span className="block text-base font-medium text-slate-700">{t.km(review.km, etaMinutes(review.km))}</span></>],
                  ].map(([n, label, value]) => (
                    <div key={label} className="overflow-hidden rounded-xl bg-white ring-1 ring-emerald-800 sm:grid sm:grid-cols-[9.5rem_minmax(0,1fr)]">
                      <dt className="flex items-center bg-emerald-800 px-4 py-2 text-lg font-bold text-white">{label}</dt>
                      <dd className="flex items-center justify-between gap-4 p-4"><div className="min-w-0 text-lg font-bold break-words text-slate-950">{value}</div>
                      {n && <button type="button" className="min-h-11 shrink-0 rounded-lg bg-emerald-50 px-4 font-bold text-emerald-900 ring-1 ring-inset ring-emerald-300 hover:bg-emerald-100" onClick={() => goTo(n)}>{t.change}<span className="sr-only"> {label}</span></button>}
                      </dd>
                    </div>
                  ))}
                </dl>
                <SafetyNote t={t} hours={hours} spoiled={form.spoiled} />
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="font-bold text-emerald-900">{t.priority}</p>
                  <p data-testid="score" className="text-xl font-extrabold text-slate-900"><bdi>{review.priority.score}/100</bdi> — {t.bands[review.priority.band]}</p>
                  <details className="mt-1">
                    <summary className="py-2 font-semibold text-emerald-900">{t.why}</summary>
                    <div className="mt-2"><Breakdown parts={review.priority.parts.map((p) => ({ ...p, key: t.parts[p.key], why: lang === 'en' ? p.why : '' }))} /></div>
                  </details>
                </div>
              </>
            )}

            <div>
              <p role="alert" className="font-semibold text-red-800">{need && t.need[need]}</p>
              <div className="mt-3 flex gap-3">
                {step > 1 && <Button kind="plain" className="min-h-14 px-5 text-lg" onClick={() => goTo(step === 5 && unsafe ? 3 : step - 1)}><BackIcon size={20} aria-hidden /> {t.back}</Button>}
                <Button type="submit" disabled={busy === 'voice' || (step === 5 && !!busy)} className="min-h-14 flex-1 text-lg">
                  {step < 5 ? <>{t.next} <NextIcon size={20} aria-hidden /></> : <><Send size={20} aria-hidden /> {unsafe ? t.sendFeed : t.send}</>}
                </Button>
              </div>
            </div>
          </form>
        </Card>
      )}

      <aside className="space-y-6">
      {!sent && step === 1 && (
        <section>
          <h2 className="mb-3 font-semibold text-slate-700">{t.examples}</h2>
          <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {SAMPLES.map((s) => <Button key={s.id} kind="plain" disabled={!!busy} className="text-sm" onClick={() => runExample(s)}>{t.example[s.id]}</Button>)}
            <Button kind="plain" disabled={!!busy} className="text-sm" onClick={runVoice}><Mic size={18} className={busy === 'voice' ? 'animate-pulse text-red-600' : 'text-emerald-700'} aria-hidden /> {t.example.voice}</Button>
          </div>
          <p dir="ltr" aria-live="polite" className="mt-3 text-center font-semibold text-slate-900">{heard && `“${heard}”`}</p>
        </section>
      )}

      {mine.length > 0 && (
        <Card>
          <h2 className="mb-2 text-lg font-bold text-slate-900">{t.mine}</h2>
          <ul className="divide-y divide-slate-100">
            {mine.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0"><p className="font-semibold text-slate-900">{foodNames(t, d.foodType)}{t.comma}{t.feeds(d.servings)}</p><p className="text-emerald-900">{d.method && d.method !== 'ngo' && t.rideStatus[d.status] || t.status[d.status]}</p></div>
                {(d.status === 'open' || d.status === 'accepted') && <span dir="ltr" className="text-2xl font-extrabold tracking-widest tabular-nums text-emerald-800">{d.otp}</span>}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="bg-emerald-50! ring-emerald-200!">
        <h2 className="text-lg font-bold text-slate-900">{PAGES[lang].tipsTitle}</h2>
        <ul className="mt-3 space-y-3">{PAGES[lang].tips.map((tip) => <li key={tip} className="flex gap-3"><Check size={20} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden /> {tip}</li>)}</ul>
      </Card>
      </aside>
      </div>
    </div>
  )
}
