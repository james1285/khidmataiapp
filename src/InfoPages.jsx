import { ArrowLeft, ArrowRight, BookOpen, Check, HandHeart, MapPin, MessageCircle, Phone, X } from 'lucide-react'
import sharing from './images/sharing.jpg'
import biryani from './images/biryani.jpg'
import buffet from './images/buffet.jpg'
import { PHOTOS } from './photos.js'
import { TEXT } from './text.js'
import { PAGES } from './pagesText.js'
import { HUBS, telLink } from './data.js'
import { SUPPORT_PHONE, supportLinks } from './support.js'
import { btn, Card, PageTitle, langProps } from './ui.jsx'
import { Go } from './Shell.jsx'

const Page = ({ lang, children }) => <div {...langProps(lang)} className={`space-y-12 lg:space-y-16 ${langProps(lang).className}`}>{children}</div>
const Heading = ({ children }) => <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{children}</h2>
const Arrow = ({ lang }) => { const Icon = lang === 'ur' ? ArrowLeft : ArrowRight; return <Icon size={19} aria-hidden /> }
// The text beside each photo says the same thing, so screen readers skip the photo.
const Photo = ({ name, className }) => <img src={PHOTOS[name]} alt="" loading="lazy" className={`object-cover ${className}`} />
const WIDE = 'aspect-[2/1] w-full md:aspect-[16/10]'
const SMALL = 'size-20 shrink-0 rounded-xl'
const big = `${btn.base} min-h-14 px-6 text-lg`

const Faq = ({ items }) => (
  <div className="mt-4 divide-y divide-slate-200 rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
    {items.map(([q, answer]) => <details key={q} className="px-5"><summary className="py-4 text-lg font-bold text-slate-900">{q}</summary><p className="max-w-prose pb-5 text-slate-700">{answer}</p></details>)}
  </div>
)

// Pages read on 2026-12-25.
// Meals per day is our own estimate: homes in Pakistan waste 30.75 of the world's 631 million tonnes (4.9%),
// and the UN counts the world total as 1 billion meals a day. 4.9% of that is about 49 million.
const SOURCES = {
  home: 'https://minutemirror.com.pk/food-we-produce-but-never-eat-food-we-buy-but-never-eat-637221/',
  value: 'https://sdpi.org/8229/news_detail',
  hunger: 'https://www.dawn.com/news/1947865',
  un: 'https://news.un.org/en/story/2024/03/1148036',
}
// One branch of each NGO, for the short list on Home.
const NGOS = HUBS.filter((h, i) => HUBS.findIndex((x) => x.name.split(' ')[0] === h.name.split(' ')[0]) === i).slice(0, 6)

const Ready = ({ t, go }) => (
  <section className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-emerald-900 p-6 text-white sm:flex-row sm:items-center sm:p-10">
    <div><h2 className="text-2xl font-extrabold sm:text-3xl">{t.readyTitle}</h2><p className="mt-1 text-lg text-emerald-100">{t.readyText}</p></div>
    <Go to="give" go={go} className={`${big} shrink-0 bg-white text-emerald-950 hover:bg-emerald-50 max-sm:w-full`}><HandHeart size={21} aria-hidden /> {t.giveFood}</Go>
  </section>
)

export function Home({ lang, go }) {
  const t = PAGES[lang], a = TEXT[lang]
  return (
    <Page lang={lang}>
      <section className="grid overflow-hidden rounded-2xl bg-emerald-950 text-white shadow-sm lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col justify-center p-6 sm:p-10 xl:p-14">
          <p className="mb-5 self-start rounded-full bg-amber-300 px-3.5 py-1.5 text-sm font-bold text-emerald-950 sm:px-4 sm:text-base">{t.appLabel}</p>
          <h1 className="animate-rise text-4xl font-extrabold tracking-tight xl:text-5xl xl:leading-tight">{a.heroTitle}</h1>
          <p className="animate-rise mt-4 text-lg text-emerald-100 xl:text-xl" style={{ animationDelay: '.15s' }}>{a.heroText}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Go to="give" go={go} className={`${big} bg-white text-emerald-950 hover:bg-emerald-50`}><HandHeart size={21} aria-hidden /> {t.giveFood}</Go>
            <Go to="near" go={go} className={`${big} text-white ring-1 ring-inset ring-emerald-500 hover:bg-emerald-900`}><MapPin size={21} aria-hidden /> {t.findNgo}</Go>
          </div>
          <p className="mt-5 text-emerald-200">{t.promise}</p>
        </div>
        <div className="relative aspect-video overflow-hidden lg:aspect-auto lg:min-h-[30rem]">
          <img src={sharing} alt={a.heroAlt} className="slow-zoom absolute inset-0 size-full object-cover object-[60%_50%]" />
        </div>
      </section>

      <section>
        <Heading>{t.wantTitle}</Heading>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {[['give', 'boxes'], ['near', 'karachi'], ['rider', 'rider']].map(([id, photo]) => (
            <Go key={id} to={id} go={go} className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-emerald-500">
              <Photo name={photo} className={WIDE} />
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="text-xl font-bold text-slate-900">{t.want[id][0]}</h3>
                <p className="mt-1 flex-1 text-slate-600">{t.want[id][1]}</p>
                <span className="mt-4 flex items-center gap-2 font-bold text-emerald-800 group-hover:underline">{t.want[id][2]} <Arrow lang={lang} /></span>
              </div>
            </Go>
          ))}
        </div>
      </section>

      <section aria-labelledby="waste" className="grid gap-8 rounded-2xl bg-emerald-50 p-6 ring-1 ring-inset ring-emerald-200 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14">
        <div>
          <h2 id="waste" className="text-lg font-bold text-emerald-900">{t.wasteTitle}</h2>
          <p className="mt-2 text-5xl font-extrabold tracking-tight text-emerald-950 sm:text-6xl xl:text-7xl">{t.waste}</p>
          <p className="mt-3 max-w-md text-xl text-slate-800">{t.wasteText}</p>
          <p className="mt-3 max-w-md text-sm text-slate-700">{t.wasteHow}</p>
          <p className="mt-5 max-w-md text-lg font-semibold text-emerald-950">{t.wasteCall}</p>
        </div>
        <div>
          <dl className="divide-y divide-emerald-200">
            {t.facts.map(([n, text]) => (
              <div key={n} className="py-4 first:pt-0"><dt className="text-2xl font-extrabold text-emerald-950 sm:text-3xl">{n}</dt><dd className="mt-0.5 text-slate-800">{text}</dd></div>
            ))}
          </dl>
          <p className="flex flex-wrap gap-x-5 text-sm">
            {Object.keys(SOURCES).map((id) => <a key={id} href={SOURCES[id]} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center text-emerald-900 underline underline-offset-4">{t.sources[id]}</a>)}
          </p>
        </div>
      </section>

      <section className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <Heading>{t.storyTitle}</Heading>
          {t.story.map((p) => <p key={p} className="mt-4 max-w-prose text-lg text-slate-700">{p}</p>)}
          <Go to="about" go={go} className={`${btn.base} ${btn.soft} mt-6 min-h-12 px-5`}>{t.moreAbout} <Arrow lang={lang} /></Go>
        </div>
        <img src={buffet} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover max-lg:-order-1 max-lg:aspect-video" />
      </section>

      <section>
        <Heading>{t.howTitle}</Heading>
        <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.how.map(([title, text], i) => (
            <li key={title} className="flex gap-4 lg:flex-col lg:gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-emerald-800 text-lg font-extrabold text-white">{i + 1}</span>
              <div><h3 className="text-lg font-bold text-slate-900">{title}</h3><p className="text-slate-600">{text}</p></div>
            </li>
          ))}
        </ol>
        <Go to="guide" go={go} className={`${btn.base} ${btn.soft} mt-6 min-h-12 px-5`}><BookOpen size={19} aria-hidden /> {t.fullGuide}</Go>
      </section>

      <section>
        <Heading>{t.whoTitle}</Heading>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 sm:gap-y-8 lg:grid-cols-3">
          {t.who.map(([title, text], i) => (
            <li key={title} className="max-sm:flex max-sm:items-center max-sm:gap-4"><Photo name={['home', 'restaurant', 'hall', 'office', 'sweets', 'mosque'][i]} className="max-sm:size-24 max-sm:shrink-0 max-sm:rounded-xl sm:aspect-[16/10] sm:w-full sm:rounded-2xl" /><div className="sm:mt-3"><h3 className="text-lg font-bold text-slate-900">{title}</h3><p className="text-slate-600">{text}</p></div></li>
          ))}
        </ul>
      </section>

      <section className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <img src={biryani} alt="" loading="lazy" className="aspect-video w-full rounded-2xl object-cover" />
        <div>
          <Heading>{t.safeTitle}</Heading>
          <ul className="mt-5 space-y-5">
            {t.safe.map(([title, text], i) => (
              <li key={title} className="flex items-center gap-4"><Photo name={['checked', 'phone', 'scraps'][i]} className={SMALL} /><div><h3 className="text-lg font-bold text-slate-900">{title}</h3><p className="text-slate-600">{text}</p></div></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="grid items-start gap-12 lg:grid-cols-2 lg:gap-14">
        <div>
          <Heading>{t.ngoTitle}</Heading>
          <p className="mt-2 text-slate-600">{t.ngoText}</p>
          <ul className="mt-4 divide-y divide-slate-200 rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
            {NGOS.map((n) => (
              <li key={n.id} className="flex items-center justify-between gap-4 px-5 py-3">
                <bdi className="min-w-0 font-bold text-slate-900">{n.name}</bdi>
                <a href={telLink(n.phone)} className="inline-flex min-h-11 shrink-0 items-center gap-2 font-semibold text-emerald-800 hover:underline"><Phone size={17} aria-hidden /> <bdi dir="ltr">{n.phone}</bdi></a>
              </li>
            ))}
          </ul>
          <Go to="near" go={go} className={`${btn.base} ${btn.soft} mt-4 min-h-12 px-5`}><MapPin size={19} aria-hidden /> {t.allNgos}</Go>
        </div>
        <div>
          <Heading>{t.faqTitle}</Heading>
          <p className="mt-2 text-slate-600">{t.faqText}</p>
          <Faq items={t.faq} />
        </div>
      </section>

      <Ready t={t} go={go} />
    </Page>
  )
}

export function Guide({ lang, go }) {
  const t = PAGES[lang]
  return (
    <Page lang={lang}>
      <div>
        <PageTitle title={t.guideTitle} intro={t.guideIntro} />
        <ol className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {t.steps.map(([title, text], i) => (
            <li key={title} className="flex gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-emerald-800 text-lg font-extrabold text-white">{i + 1}</span>
              <div><h2 className="text-lg font-bold text-slate-900">{title}</h2><p className="mt-1 text-slate-700">{text}</p></div>
            </li>
          ))}
        </ol>
      </div>
      <section>
        <Heading>{t.packTitle}</Heading>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {[[t.doTitle, t.dos, Check, 'bg-emerald-50 ring-emerald-200', 'text-emerald-700'], [t.dont, t.donts, X, 'bg-red-50 ring-red-200', 'text-red-700']].map(([title, items, Icon, box, color]) => (
            <div key={title} className={`rounded-2xl p-5 ring-1 ring-inset sm:p-6 ${box}`}>
              <h3 className="text-lg font-bold text-slate-900">{title}</h3>
              <ul className="mt-3 space-y-2.5">{items.map((x) => <li key={x} className="flex gap-3"><Icon size={21} className={`mt-0.5 shrink-0 ${color}`} aria-hidden /> {x}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>
      <section>
        <Heading>{t.faqTitle}</Heading>
        <div className="max-w-4xl"><Faq items={t.faq} /></div>
      </section>
      <Ready t={t} go={go} />
    </Page>
  )
}

export function About({ lang, go }) {
  const t = PAGES[lang]
  return (
    <Page lang={lang}>
      <PageTitle title={t.aboutTitle} intro={t.aboutIntro} />
      <section className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <Heading>{t.whyTitle}</Heading>
          {t.why.map((p) => <p key={p} className="mt-4 text-lg text-slate-700">{p}</p>)}
        </div>
        <img src={buffet} alt="" className="aspect-video w-full rounded-2xl object-cover" />
      </section>
      <section className="rounded-2xl bg-emerald-950 p-6 text-white sm:p-10">
        <p className="text-4xl font-extrabold sm:text-5xl">{t.fact}</p>
        <p className="mt-2 max-w-2xl text-lg text-emerald-100">{t.factText}</p>
        <a href={SOURCES.value} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-10 items-center text-emerald-200 underline underline-offset-4">{t.source}</a>
      </section>
      <section>
        <Heading>{t.doWhat}</Heading>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {t.what.map(([title, text], i) => <div key={title} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200"><Photo name={['karachi', 'checked', 'rider'][i]} className={WIDE} /><div className="p-5 sm:p-6"><h3 className="text-xl font-bold text-slate-900">{title}</h3><p className="mt-1 text-slate-700">{text}</p></div></div>)}
        </div>
      </section>
      <section className="grid gap-8 md:grid-cols-2 lg:gap-14">
        {[[t.aiTitle, t.aiText, 'phone'], [t.nowTitle, t.nowText, 'office']].map(([title, text, photo]) => (
          <div key={title}><Photo name={photo} className="aspect-[2/1] w-full rounded-2xl" /><h2 className="mt-4 text-2xl font-extrabold text-slate-900">{title}</h2><p className="mt-2 text-lg text-slate-700">{text}</p></div>
        ))}
      </section>
      <Ready t={t} go={go} />
    </Page>
  )
}

export function Contact({ lang, go }) {
  const t = PAGES[lang], a = TEXT[lang]
  const links = supportLinks(SUPPORT_PHONE)
  return (
    <Page lang={lang}>
      <div>
      <PageTitle title={t.contactTitle} intro={t.contactIntro} />
      <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="flex flex-col">
          <Photo name="phone" className={SMALL} /><h2 className="mt-4 text-xl font-bold text-slate-900">{t.appHelp}</h2>
          {links ? (
            <>
              <p className="mt-1 flex-1 text-slate-700">{t.appHelpText}</p>
              <a href={links.call} className={`${btn.base} ${btn.primary} mt-5 min-h-12 whitespace-nowrap`}><Phone size={18} aria-hidden /> {a.call} <bdi dir="ltr">{SUPPORT_PHONE}</bdi></a>
              <a href={links.whatsapp} target="_blank" rel="noreferrer" className={`${btn.base} ${btn.plain} mt-2 min-h-12`}><MessageCircle size={18} aria-hidden /> {a.whatsapp}</a>
            </>
          ) : <p className="mt-1 text-slate-700">{t.soon}</p>}
        </Card>
        {[['near', 'boxes', t.foodHelp, t.foodHelpText, t.seeNgos], ['guide', 'restaurant', t.learnHelp, t.learnHelpText, t.openGuide]].map(([id, photo, title, text, action]) => (
          <Card key={id} className="flex flex-col">
            <Photo name={photo} className={SMALL} /><h2 className="mt-4 text-xl font-bold text-slate-900">{title}</h2>
            <p className="mt-1 flex-1 text-slate-700">{text}</p>
            <Go to={id} go={go} className={`${btn.base} ${btn.soft} mt-5 min-h-12`}>{action} <Arrow lang={lang} /></Go>
          </Card>
        ))}
      </div>
      </div>
      <Ready t={t} go={go} />
    </Page>
  )
}
