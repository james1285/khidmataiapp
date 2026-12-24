import { useState } from 'react'
import { Phone, MapPin, HandHeart, PackageCheck } from 'lucide-react'
import { AREAS, nearbyNgos, mapLink, telLink } from './data.js'
import { btn, Button, Card, PageTitle, langProps } from './ui.jsx'
import PlacePicker from './PlacePicker.jsx'
import { TEXT } from './text.js'

export default function NearMe({ lang, onGive }) {
  const [place, setPlace] = useState({ areaId: '', spot: null })
  const t = TEXT[lang]
  const from = place.spot ?? AREAS.find((a) => a.id === place.areaId)

  return (
    <div {...langProps(lang)} className={`mx-auto max-w-2xl space-y-6 lg:max-w-none ${langProps(lang).className}`}>
      <PageTitle title={t.nearTitle} intro={t.nearIntro} />

      <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[23rem_minmax(0,1fr)]">
      <Card className="lg:sticky lg:top-24">
        <PlacePicker t={t} id="near-area" {...place} onChange={setPlace} />
        <Button kind="soft" className="mt-6 hidden min-h-14 w-full lg:flex" onClick={onGive}><HandHeart size={21} aria-hidden /> {t.haveFood}</Button>
      </Card>

      <section>
        <h2 className="mb-3 text-xl font-bold text-slate-900">{from ? t.nearest : t.allNgos}</h2>
        <ol className="grid gap-3 xl:grid-cols-2">
          {nearbyNgos(from).map(({ site, km }, i) => (
            <li key={site.id} style={{ animationDelay: `${i * 60}ms` }} className={`animate-rise rounded-2xl bg-white p-5 shadow-sm ${from && i === 0 ? 'ring-2 ring-emerald-600' : 'ring-1 ring-slate-200'}`}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 text-lg font-bold text-slate-900"><bdi>{site.name}, {site.area}</bdi></h3>
                {km != null && <p className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-1 font-bold text-emerald-900">{t.away(km)}</p>}
              </div>
              <p className="mt-1 text-slate-700"><bdi>{site.address}</bdi></p>
              {site.collects && <p className="mt-2 flex items-center gap-2 font-semibold text-emerald-900"><PackageCheck size={19} className="shrink-0" aria-hidden /> {t.collects}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={telLink(site.phone)} aria-label={`${t.call}: ${site.name}, ${site.phone}`} className={`${btn.base} ${btn.primary} min-h-12 flex-1 whitespace-nowrap px-3`}><Phone size={18} className="shrink-0" aria-hidden /> <bdi dir="ltr">{site.phone}</bdi></a>
                <a href={mapLink(site)} target="_blank" rel="noreferrer" aria-label={`${t.map}: ${site.name}, ${site.area}`} className={`${btn.base} ${btn.plain} min-h-12 flex-1 whitespace-nowrap px-3`}><MapPin size={18} className="shrink-0" aria-hidden /> {t.map}</a>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-4 rounded-xl bg-amber-50 p-4 font-semibold text-amber-950 ring-1 ring-inset ring-amber-300">{t.callFirst}</p>
        <p className="mt-3 text-sm text-slate-600">{t.ngoSource}</p>
      </section>
      </div>

      <Button className="min-h-14 w-full text-lg lg:hidden" onClick={onGive}><HandHeart size={21} aria-hidden /> {t.haveFood}</Button>
    </div>
  )
}
