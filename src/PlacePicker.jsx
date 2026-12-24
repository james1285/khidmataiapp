import { useState } from 'react'
import { LocateFixed } from 'lucide-react'
import { AREAS, areaNear } from './data.js'
import { locate } from './location.js'
import { Button, Field, input } from './ui.jsx'

// Finds the user's area from their location, or lets them choose it.
// onChange gets { areaId, spot }, where spot is the exact position or null.
export default function PlacePicker({ t, id, areaId, spot, kind = 'primary', onChange }) {
  const [state, setState] = useState(null) // null, 'busy', 'failed' or 'outside'

  async function find() {
    setState('busy')
    try {
      const here = await locate()
      const area = areaNear(here)
      if (!area) return setState('outside')
      setState(null)
      onChange({ areaId: area.id, spot: here })
    } catch {
      setState('failed')
    }
  }

  const found = spot && !state && AREAS.find((a) => a.id === areaId)
  return (
    <div className="space-y-3">
      <Button kind={kind} disabled={state === 'busy'} className="min-h-14 w-full text-lg" onClick={find}>
        <LocateFixed size={22} className={state === 'busy' ? 'animate-pulse' : ''} aria-hidden /> {state === 'busy' ? t.locating : t.useLocation}
      </Button>
      <p role="status" className={`font-semibold empty:hidden ${found ? 'text-emerald-900' : 'text-amber-900'}`}>
        {found ? t.located(found.name) : state === 'failed' ? t.locateFailed : state === 'outside' ? t.locateOutside : ''}
      </p>
      <Field label={t.area}>
        <select id={id} className={`${input} min-h-12`} value={areaId} onChange={(e) => { setState(null); onChange({ areaId: e.target.value, spot: null }) }}>
          <option value="" disabled>{t.chooseArea}</option>
          {AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </Field>
    </div>
  )
}
