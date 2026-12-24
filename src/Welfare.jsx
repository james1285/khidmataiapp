import { useState } from 'react'
import { ArrowDown, CheckCircle2, KeyRound, PackageCheck } from 'lucide-react'
import { btn, Button, Card, Field, input, PageTitle, langProps } from './ui.jsx'
import { TEXT, foodNames } from './text.js'
import { PAGES } from './pagesText.js'
import SendMethods from './SendMethods.jsx'

// After a way is chosen: check the donor's code, then confirm the food arrived.
function Handover({ t, s, d, onMethod, onVerify, onDeliver }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState(false)
  const [hint, setHint] = useState(false)

  if (d.status === 'picked') return (
    <div className="animate-rise space-y-4">
      <p className="flex items-center gap-2 text-lg font-bold text-emerald-900"><CheckCircle2 size={23} className="shrink-0" aria-hidden /> {s.codeOk}</p>
      <Button className="min-h-14 w-full text-lg" onClick={() => onDeliver(d.id)}><PackageCheck size={21} aria-hidden /> {s.confirm}</Button>
    </div>
  )
  return (
    <form className="animate-rise" onSubmit={(e) => { e.preventDefault(); if (!onVerify(d.id, code)) setError(true) }}>
      <p className="flex items-center gap-2 text-lg font-bold text-emerald-900"><CheckCircle2 size={23} className="shrink-0" aria-hidden /> {s.chosen}: {s.methods[d.method][0]}</p>
      <label htmlFor="otp" className="mt-5 block font-semibold text-slate-900">{d.method === 'ngo' ? s.codePickup : s.codeArrive}</label>
      <div className="mt-2 flex flex-wrap gap-3">
        <input id="otp" dir="ltr" value={code} inputMode="numeric" autoComplete="off" maxLength={4} placeholder="0000" aria-invalid={error} aria-describedby="otp-help"
          onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setError(false) }}
          className={`h-14 w-40 rounded-xl border-2 bg-white px-4 text-center text-2xl font-extrabold tracking-[.3em] tabular-nums placeholder:text-slate-300 ${error ? 'border-red-600' : 'border-emerald-300'}`} />
        <button type="submit" disabled={code.length !== 4} className={`${btn.base} ${btn.primary} min-h-14 flex-1 whitespace-nowrap text-lg`}><KeyRound size={20} aria-hidden /> {s.check}</button>
      </div>
      <div id="otp-help" role="status" className="mt-2">
        {error && <p className="font-semibold text-red-800">{s.wrong}</p>}
        {hint
          ? <p className="font-semibold text-slate-900">{s.demoCode}: <bdi>{d.otp}</bdi></p>
          : <button type="button" className="min-h-11 font-semibold text-emerald-800 underline underline-offset-4" onClick={() => setHint(true)}>{s.showCode}</button>}
      </div>
      <Button kind="plain" className="mt-3 w-full" onClick={() => onMethod(d.id, null)}>{s.change}</Button>
    </form>
  )
}

export default function Welfare({ lang, live, mineId, selectedId, onSelect, onMethod, onVerify, onDeliver, lastDelivered, onImpact }) {
  const t = TEXT[lang], s = PAGES[lang].send
  const find = (id) => live.find((x) => x.id === id)
  const d = find(selectedId) ?? find(mineId) ?? live.find((x) => x.status === 'open' && !x.compost) ?? live[0]

  return (
    <div {...langProps(lang)} className={`mx-auto max-w-5xl space-y-6 ${langProps(lang).className}`}>
      <PageTitle title={s.title} intro={s.intro} />

      {lastDelivered && (
        <div role="status" key={lastDelivered.id} className="animate-rise flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-950 px-5 py-4 text-white">
          <p className="flex min-w-0 items-center gap-3 font-semibold"><CheckCircle2 size={22} className="shrink-0" aria-hidden /> {lastDelivered.outcome === 'compost' ? s.fedAnimals : s.delivered(lastDelivered.servings)}</p>
          <Button kind="plain" onClick={onImpact}>{s.seeImpact}</Button>
        </div>
      )}

      {!d ? <Card className="py-14 text-center text-lg font-semibold text-slate-900">{s.none}</Card> : (
        <Card className="space-y-6">
          <div className="grid items-start gap-5 md:grid-cols-2">
            <div>
              <Field label={s.which}>
                <select id="which" className={`${input} min-h-14 text-lg font-semibold`} value={d.id} onChange={(e) => onSelect(e.target.value)}>
                  {live.map((x) => <option key={x.id} value={x.id}>{foodNames(t, x.foodType)}{t.comma}{t.feeds(x.servings)} ({x.venue.name})</option>)}
                </select>
              </Field>
              <p className={`mt-3 font-semibold ${d.compost ? 'text-red-800' : 'text-emerald-900'}`}>{d.compost ? t.unsafe : t.safe(t.time(d.hours))}</p>
            </div>
            <dl className="rounded-xl bg-slate-50 p-4 ring-1 ring-inset ring-slate-200">
              <dt className="font-bold text-emerald-800">{t.from}</dt><dd className="font-bold break-words text-slate-900"><bdi>{d.venue.name}, {d.address}, {d.venue.area}</bdi></dd>
              <dd aria-hidden className="my-1 text-emerald-700"><ArrowDown size={20} /></dd>
              <dt className="font-bold text-emerald-800">{t.to}</dt><dd className="font-bold break-words text-slate-900"><bdi>{d.hub.name}, {d.hub.address ?? d.hub.area}</bdi><span className="block font-medium text-slate-700">{t.km(d.km, d.eta)}</span></dd>
            </dl>
          </div>

          <div className="border-t border-slate-200 pt-6">
            {d.status === 'open'
              ? <><h2 className="mb-1 text-xl font-extrabold text-slate-900">{s.choose}</h2><p className="mb-4 text-slate-700">{t.rideHelp}</p><SendMethods key={d.id} lang={lang} d={d} onMethod={onMethod} /></>
              : <Handover key={d.id} t={t} s={s} d={d} onMethod={onMethod} onVerify={onVerify} onDeliver={onDeliver} />}
          </div>
        </Card>
      )}
    </div>
  )
}
