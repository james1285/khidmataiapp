import { useEffect, useRef, useState } from 'react'
import { CO2_PER_MEAL, SEED_REROUTED, seedDonations, seedHistory, createDonation, enrich } from './data.js'
import Donor from './Donor.jsx'
import NearMe from './NearMe.jsx'
import Welfare from './Welfare.jsx'
import Impact from './Impact.jsx'
import { Home, Guide, About, Contact } from './InfoPages.jsx'
import { Header, BottomBar, Footer, PAGE_IDS } from './Shell.jsx'
import { PAGES } from './pagesText.js'

// The page is kept in the address, as in #/give, so links and the Back button work.
const pageFromUrl = () => PAGE_IDS.find((id) => location.hash === `#/${id}`) ?? 'home'

function Demo({ lang, setLang, onReset }) {
  const [page, setPage] = useState(pageFromUrl)
  const [menuOpen, setMenuOpen] = useState(false)
  const [now, setNow] = useState(Date.now)
  const [donations, setDonations] = useState(() => seedDonations(Date.now()))
  const [log, setLog] = useState(() => seedHistory(Date.now()))
  const [mineIds, setMineIds] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [lastDelivered, setLastDelivered] = useState(null)
  const seen = useRef({ meals: log.reduce((s, x) => s + x.meals, 0), co2: log.reduce((s, x) => s + x.meals, 0) * CO2_PER_MEAL, active: 4, rerouted: SEED_REROUTED })

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const follow = () => { setMenuOpen(false); setPage(pageFromUrl()); window.scrollTo(0, 0) }
    addEventListener('hashchange', follow)
    return () => removeEventListener('hashchange', follow)
  }, [])
  useEffect(() => { document.title = page === 'home' ? 'KhidmatAI' : `${PAGES[lang].nav[page][0]} | KhidmatAI` }, [page, lang])

  const live = donations.filter((d) => d.status !== 'delivered').map((d) => enrich(d, now, donations))
    .sort((a, b) => b.priority.score - a.priority.score)

  const mine = mineIds.map((id) => enrich(donations.find((d) => d.id === id), now, donations))

  const go = (id) => { setPage(id); window.scrollTo(0, 0); if (pageFromUrl() !== id) location.hash = `/${id}` }
  const patch = (id, change) => setDonations((ds) => ds.map((d) => (d.id === id ? { ...d, ...change } : d)))

  function broadcast(form) {
    const d = createDonation(form, donations, Date.now())
    setNow(Date.now())
    setDonations((ds) => [...ds, d])
    setMineIds((ids) => [d.id, ...ids])
    return d.id
  }
  // Sets how the food will travel, or clears it with null to choose again.
  function sendBy(id, method) {
    setSelectedId(id)
    patch(id, { status: method ? 'accepted' : 'open', method })
  }
  function verify(id, code) {
    if (donations.find((d) => d.id === id).otp !== code) return false
    patch(id, { status: 'picked' })
    return true
  }
  function deliver(id) {
    const d = live.find((x) => x.id === id)
    if (d?.status !== 'picked') return
    const outcome = d.compost ? 'compost' : 'human'
    patch(id, { status: 'delivered', outcome })
    setLog((l) => [...l, { id, venue: d.venue, meals: d.servings, at: Date.now(), compost: d.compost }])
    setLastDelivered({ ...d, outcome })
    setSelectedId(null)
    window.scrollTo(0, 0)
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Header lang={lang} setLang={setLang} page={page} go={go} menuOpen={menuOpen} setMenuOpen={setMenuOpen} onReset={onReset} />

      {/* The working pages stay mounted, so a half-filled form survives a look at another page. */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 sm:py-9">
        {page === 'home' && <Home lang={lang} go={go} />}
        <div hidden={page !== 'give'}>
          <Donor lang={lang} now={now} donations={donations} mine={mine} onBroadcast={broadcast} onMethod={sendBy} onOpen={(id) => { setSelectedId(id); setLastDelivered(null); go('rider') }} />
        </div>
        <div hidden={page !== 'near'}>
          <NearMe lang={lang} onGive={() => go('give')} />
        </div>
        <div hidden={page !== 'rider'}>
          <Welfare lang={lang} live={live} mineId={mineIds[0]} selectedId={selectedId} onSelect={(id) => { setSelectedId(id); setLastDelivered(null) }} onMethod={sendBy} onVerify={verify} onDeliver={deliver}
            lastDelivered={lastDelivered} onImpact={() => go('impact')} />
        </div>
        {page === 'impact' && <Impact log={log} active={live.length} now={now} seen={seen} />}
        {page === 'guide' && <Guide lang={lang} go={go} />}
        {page === 'about' && <About lang={lang} go={go} />}
        {page === 'contact' && <Contact lang={lang} go={go} />}
      </main>

      <Footer lang={lang} go={go} onReset={onReset} />
      <BottomBar lang={lang} page={page} go={go} />
    </div>
  )
}

export default function App() {
  const [run, setRun] = useState(0)
  const [lang, setLang] = useState('en')
  return <Demo key={run} lang={lang} setLang={setLang} onReset={() => setRun((r) => r + 1)} />
}
