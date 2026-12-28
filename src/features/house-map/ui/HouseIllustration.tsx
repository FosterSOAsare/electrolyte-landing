import type { ReactNode } from 'react'
import type { RoomId } from '../data/rooms'

type HouseIllustrationProps = {
  lit: ReadonlySet<RoomId>
  selected: RoomId
  onSelect: (room: RoomId) => void
}

const fade = 'transition-[fill,opacity] duration-500 motion-reduce:transition-none'

// Each cable leaves the fuse board in the hall and ends at that room's light.
const cables: Record<RoomId, string> = {
  hall: 'M400 452 V432',
  living: 'M392 470 H372 V410 H236 V432',
  kitchen: 'M408 470 H444 V410 H560 V446',
  bedroom: 'M392 462 H378 V240 H250 V262',
  bathroom: 'M408 462 H422 V240 H530 V256',
  loft: 'M400 452 V166',
  outside: 'M408 478 H448 V404 H676 V452',
}

export function HouseIllustration({ lit, selected, onSelect }: HouseIllustrationProps) {
  const room = (id: RoomId, shape: ReactNode, contents: ReactNode) => {
    const on = lit.has(id)
    return (
      <g onClick={() => onSelect(id)} className="cursor-pointer">
        <g className={`${fade} ${on ? 'fill-glow' : 'fill-brand'} ${id === selected ? '' : on ? 'opacity-85' : ''}`}>{shape}</g>
        <g className={`${fade} ${on ? 'fill-brand' : 'fill-ink/60'}`}>{contents}</g>
      </g>
    )
  }
  const lamp = (id: RoomId) => `${fade} ${lit.has(id) ? 'fill-white' : 'fill-muted'}`

  return (
    <svg viewBox="0 40 900 560" aria-hidden="true" className="block h-auto w-full overflow-visible">
      {/* sky and ground */}
      <circle cx="792" cy="112" r="34" className="fill-line" />
      <circle cx="778" cy="102" r="31" className="fill-ink" />
      {[[90, 120], [180, 80], [640, 90], [860, 210], [60, 260], [700, 190]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.5" className="fill-line" />
      ))}
      <path d="M-2000 560 H3000 V600 H-2000Z" className="fill-brand" />
      <path d="M20 560 a46 46 0 0 1 92 0Z M74 560 a30 30 0 0 1 60 0Z" className="fill-brand" />

      {/* chimney and house shell */}
      <path d="M548 100 h46 v90 h-46Z" className="fill-line" />
      <path d="M400 62 L692 236 H664 V564 H136 V236 H108Z" className="fill-panel" />

      {room('loft', <path d="M400 88 L632 226 H168Z" />, <>
        <path d="M250 226 v-30 h52 v30Z M308 226 v-22 h34 v22Z" />
        <path d="M470 226 v-38 h86 v6 h-6 v32 h-6 v-32 h-68 v32Z" />
        <path d="M496 188 v-24 h38 v24Z" />
      </>)}
      {room('bedroom', <path d="M150 240 H394 V396 H150Z" />, <>
        <path d="M164 330 h10 v32 h128 q10 0 10 10 v24 h-10 v-12 H174 v12 h-10Z" />
        <rect x="180" y="342" width="42" height="18" rx="7" />
        <path d="M330 396 v-90 h50 v90Z" />
      </>)}
      {room('bathroom', <path d="M406 240 H650 V396 H406Z" />, <>
        <path d="M424 346 h118 v14 q0 28 -28 28 h-62 q-28 0 -28 -28Z M440 386 h8 v10 h-8Z M518 386 h8 v10 h-8Z" />
        <path d="M578 346 h52 q0 24 -18 26 v24 h-16 v-24 q-18 -2 -18 -26Z" />
        <circle cx="604" cy="306" r="22" />
      </>)}
      {room('living', <path d="M150 410 H350 V552 H150Z" />, <>
        <path d="M168 506 q0 -12 12 -12 h8 v-22 q0 -10 10 -10 h84 q10 0 10 10 v22 h8 q12 0 12 12 v34 h-8 v12 h-10 v-12 H186 v12 h-10 v-12 h-8Z" />
        <path d="M322 552 v-34 q-16 -14 -4 -34 q8 -14 12 -30 q4 16 12 30 q8 20 -8 34 v34Z" />
      </>)}
      {room('hall', <path d="M362 410 H438 V552 H362Z" />, <>
        <path d="M378 552 v-58 h44 v58Z" />
        <rect x="384" y="450" width="32" height="26" rx="3" />
      </>)}
      {room('kitchen', <path d="M450 410 H650 V552 H450Z" />, <>
        <path d="M466 552 v-46 h168 v46Z M462 498 h176 v8 H462Z" />
        <path d="M470 418 h72 v34 h-72Z M578 418 h56 v34 h-56Z" />
        <path d="M584 498 v-18 h30 v18Z M614 484 h8 v8 h-8Z" />
      </>)}
      <g onClick={() => onSelect('outside')} className="cursor-pointer">
        <rect x="664" y="400" width="236" height="164" className="fill-ink/0" />
        <path d="M676 462 L772 560 H664 V462Z" className={`${fade} fill-glow ${lit.has('outside') ? 'opacity-45' : 'opacity-0'}`} />
        <path d="M716 548 v-26 q0 -8 8 -9 l22 -3 l22 -26 q4 -5 11 -5 h42 q7 0 12 5 l20 26 l14 3 q9 2 9 11 v24Z" className={`${fade} ${lit.has('outside') ? 'fill-accent' : 'fill-muted'}`} />
        <path d="M758 509 l17 -19 q2 -2 5 -2 h15 v21Z M802 488 h17 q4 0 6 2 l14 19 h-37Z" className="fill-ink" />
        <circle cx="752" cy="548" r="14" className="fill-line" />
        <circle cx="842" cy="548" r="14" className="fill-line" />
        <rect x="664" y="496" width="16" height="30" rx="4" className="fill-line" />
        <path d="M680 514 q16 34 38 14" fill="none" strokeWidth="3" className="stroke-line" />
        <path d="M664 452 h20 l4 18 h-24Z" className={lamp('outside')} />
      </g>

      {/* cables */}
      {(Object.keys(cables) as RoomId[]).map((id) => (
        <path
          key={id}
          d={cables[id]}
          pathLength={1}
          fill="none"
          strokeWidth="4"
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray="1 1"
          className={`pointer-events-none stroke-accent-dark transition-[stroke-dashoffset,opacity] duration-600 motion-reduce:transition-none ${
            lit.has(id) ? 'opacity-100 [stroke-dashoffset:0]' : 'opacity-0 [stroke-dashoffset:1]'
          }`}
        />
      ))}

      {/* lamps */}
      <g className="pointer-events-none">
        <path d="M384 176 q0 -14 16 -14 q16 0 16 14Z" className={lamp('loft')} />
        <path d="M230 278 q2 -18 20 -18 q18 0 20 18Z" className={lamp('bedroom')} />
        <path d="M514 266 q0 -10 16 -10 q16 0 16 10Z" className={lamp('bathroom')} />
        <path d="M214 450 q2 -20 22 -20 q20 0 22 20Z" className={lamp('living')} />
        <path d="M388 440 q0 -10 12 -10 q12 0 12 10Z" className={lamp('hall')} />
        <path d="M476 453 h60 v5 h-60Z M584 453 h44 v5 h-44Z" className={lamp('kitchen')} />
        <path d="M546 460 q0 -14 14 -14 q14 0 14 14Z" className={lamp('kitchen')} />
      </g>
    </svg>
  )
}
