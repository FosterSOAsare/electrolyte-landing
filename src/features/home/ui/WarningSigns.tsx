import type { ReactNode } from 'react'

const socket = (
  <>
    <rect x="50" y="26" width="100" height="100" rx="14" className="fill-white" />
    <circle cx="100" cy="76" r="33" className="fill-panel" />
    <circle cx="87" cy="76" r="5" className="fill-ink" />
    <circle cx="113" cy="76" r="5" className="fill-ink" />
  </>
)

const signs: { title: string; text: string; art: ReactNode }[] = [
  {
    title: 'Lights that flicker',
    text: 'If a new bulb flickers too, the fitting or the wiring could be loose.',
    art: (
      <>
        <path d="M100 0 V38" strokeWidth="4" className="stroke-ink" />
        <rect x="88" y="34" width="24" height="20" rx="4" className="fill-ink" />
        <path d="M100 52 c26 0 40 18 40 38 c0 24 -18 40 -40 40 c-22 0 -40 -16 -40 -40 c0 -20 14 -38 40 -38Z" className="fill-glow" />
        <path d="M86 92 l8 -14 l8 18 l8 -18 l6 14" fill="none" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" className="stroke-accent-dark" />
        <path d="M40 74 l-16 -6 M38 98 h-18 M160 74 l16 -6 M162 98 h18" strokeWidth="5" strokeLinecap="round" className="stroke-accent" />
      </>
    ),
  },
  {
    title: 'Marks around a socket',
    text: 'Brown or black marks mean it has been too hot. Stop using it.',
    art: (
      <>
        {socket}
        <ellipse cx="120" cy="64" rx="25" ry="31" transform="rotate(28 120 64)" className="fill-muted/35" />
        <ellipse cx="117" cy="69" rx="16" ry="21" transform="rotate(28 117 69)" className="fill-ink/55" />
        <circle cx="113" cy="76" r="8" className="fill-ink" />
        <path d="M150 34 q14 -10 4 -22 M164 48 q18 -8 12 -24" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-muted" />
      </>
    ),
  },
  {
    title: 'Too many extension leads',
    text: 'Leads plugged into leads can overheat. Extra sockets fix that.',
    art: (
      <>
        <path d="M10 118 q30 24 44 -14" fill="none" strokeWidth="5" className="stroke-ink" />
        <rect x="42" y="78" width="124" height="34" rx="10" className="fill-white" />
        {[66, 104, 142].map((x) => (
          <g key={x}>
            <rect x={x - 13} y="50" width="26" height="36" rx="6" className="fill-brand" />
            <path d={`M${x} 50 q0 -28 ${x - 104 || 6} -50`} fill="none" strokeWidth="5" className="stroke-brand" />
          </g>
        ))}
        <circle cx="156" cy="103" r="4" className="fill-accent" />
      </>
    ),
  },
  {
    title: 'Buzzing or crackling',
    text: 'Switches and sockets should be silent. A noise can mean a loose wire.',
    art: (
      <>
        <rect x="56" y="24" width="88" height="104" rx="14" className="fill-white" />
        <rect x="80" y="44" width="40" height="64" rx="6" className="fill-line" />
        <path d="M80 50 q0 -6 6 -6 h28 q6 0 6 6 v26 h-40Z" className="fill-panel" />
        <path d="M42 56 q-12 20 0 40 M26 46 q-20 30 0 60 M158 56 q12 20 0 40 M174 46 q20 30 0 60" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-accent" />
      </>
    ),
  },
]

export function WarningSigns() {
  return (
    <section id="warning-signs" aria-labelledby="warning-signs-title" className="bg-panel py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2 id="warning-signs-title" className="type-headline max-w-[18ch] text-display text-balance">
          Four signs your wiring needs a look
        </h2>
        <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {signs.map(({ title, text, art }) => (
            <li key={title}>
              <svg viewBox="0 0 200 150" aria-hidden="true" className="w-full rounded-3xl bg-line">
                {art}
              </svg>
              <h3 className="mt-5 text-heading font-semibold">{title}</h3>
              <p className="mt-1 text-lg text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
