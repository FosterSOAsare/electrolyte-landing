import { FileText, Phone } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from 'react'
import { business } from '../../shared/data/business'
import { photos } from '../../shared/data/photos'
import { Button } from '../../shared/ui/Button'

type LampProps = { lightsOn: boolean; active: boolean; onBuiltChange: (built: boolean) => void }

// If the 3D code can't be downloaded, the header still works without it.
const LampAssembly = lazy<ComponentType<LampProps>>(() =>
  import('./LampAssembly').catch(() => ({ default: LampUnavailable })),
)

function LampUnavailable({ onBuiltChange }: LampProps) {
  useEffect(() => onBuiltChange(true), [onBuiltChange])
  return null
}

/** A number in the description. It lights up with the lamp. */
function Metric({ lit, order, children }: { lit: boolean; order: number; children: string }) {
  return (
    <strong
      style={{ transitionDelay: lit ? `${300 + order * 260}ms` : '0ms' }}
      className={`type-headline text-[1.3em] whitespace-nowrap transition-[color,text-shadow] duration-500 motion-reduce:transition-none ${
        lit ? 'text-glow [text-shadow:0_0_1.1em_var(--color-accent)]' : 'text-white'
      }`}
    >
      {children}
    </strong>
  )
}

const links = [
  { href: '#services', label: 'Services' },
  { href: '#fault-finder', label: 'Fault finder' },
  { href: '#how-it-works', label: 'How it works' },
]

function canShow3D() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'))
  } catch {
    return false
  }
}

/** Opens in the dark. Scrolling builds a lamp, and finishing it turns the lights on. */
export function HomeHero() {
  const track = useRef<HTMLDivElement>(null)
  const [show3D] = useState(canShow3D)
  const [visible, setVisible] = useState(true)
  const [lightsOn, setLightsOn] = useState(!show3D)

  useEffect(() => {
    if (!track.current) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(track.current)
    return () => observer.disconnect()
  }, [])

  // The header stays in place while the lamp is built and lit, then the page moves on.
  // Short screens skip that, so nothing in the header is cut off.
  return (
    <div ref={track} className={show3D ? 'bg-ink [@media(min-height:42rem)]:h-[255svh]' : ''}>
      <header
        className={`isolate flex min-h-[min(100svh,58rem)] flex-col overflow-hidden bg-ink text-white [&_:focus-visible]:outline-white ${
          show3D
            ? 'relative [@media(min-height:42rem)]:sticky [@media(min-height:42rem)]:top-0'
            : 'relative'
        }`}
      >
        <img
          src={photos.kitchenLighting.src}
          alt={photos.kitchenLighting.alt}
          className={`absolute inset-0 -z-20 size-full object-cover object-[78%_50%] transition-[filter] duration-700 motion-reduce:transition-none ${
            lightsOn ? 'brightness-100' : 'brightness-[0.18] saturate-50'
          }`}
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/55 to-ink/50 lg:bg-linear-to-r lg:from-ink/95 lg:via-ink/65 lg:to-ink/5" />
        {show3D && (
          <div className="pointer-events-none absolute inset-0 -z-10">
            <Suspense fallback={null}>
              <LampAssembly lightsOn={lightsOn} active={visible} onBuiltChange={setLightsOn} />
            </Suspense>
          </div>
        )}

        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 sm:px-8">
          <div className="flex min-h-24 items-center justify-between gap-6">
            <p className="type-headline text-2xl">{business.name}</p>
            <nav aria-label="Main" className="hidden gap-9 md:flex">
              {links.map(({ href, label }) => (
                <a key={href} href={href} className="py-3 font-medium underline-offset-8 hover:underline">
                  {label}
                </a>
              ))}
            </nav>
            <a
              href={business.phoneHref}
              className="rounded-full bg-ink/60 px-5 py-3 font-semibold tabular-nums hover:bg-ink"
            >
              {business.phone}
            </a>
          </div>

          <div className="mt-auto pt-40 pb-10 lg:pb-16">
            <h1 className="type-headline max-w-[13ch] text-[clamp(2.9rem,6.6vw,6rem)] leading-[0.98]">
              Good light starts with good wiring
            </h1>
            <p className="mt-6 max-w-[46ch] text-lg text-pretty sm:text-xl">
              Repairs, rewiring, lighting and EV chargers for homes and small businesses.{' '}
              <Metric lit={lightsOn} order={0}>{business.metrics.jobs}</Metric> jobs finished, rated{' '}
              <Metric lit={lightsOn} order={1}>{business.metrics.rating}</Metric> out of&nbsp;5, and{' '}
              <Metric lit={lightsOn} order={2}>{business.metrics.firstVisit}</Metric> faults fixed on the first visit.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href={business.phoneHref} icon={Phone}>
                Call now
              </Button>
              <Button href="#quote" variant="light" icon={FileText}>
                Get a quote
              </Button>
            </div>
          </div>
        </div>
      </header>
    </div>
  )
}
