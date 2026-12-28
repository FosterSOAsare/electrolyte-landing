import { motion, useMotionTemplate, useReducedMotion, useSpring, useTime, useTransform } from 'motion/react'
import { useRef, useState, type PointerEvent } from 'react'
import type { Job } from '../../quote/data/jobs'
import { ServiceGrid } from '../../services/ui/ServiceGrid'

/**
 * Starts in the dark with a pool of lamplight swinging across it, or following the cursor.
 * When the last service has switched on, the whole section floods with light.
 */
export function ServicesSection({ onChoose }: { onChoose: (job: Job) => void }) {
  const still = useReducedMotion()
  const [allLit, setAllLit] = useState(false)
  const bright = still || allLit
  const guided = useRef(false)
  const time = useTime()

  // The lamp swings by itself until a cursor takes over. Positions are percentages of the section.
  const aimX = useSpring(50, { stiffness: 70, damping: 16 })
  const aimY = useSpring(18, { stiffness: 70, damping: 16 })
  const x = useTransform([time, aimX], ([now, aimed]: number[]) => (guided.current ? aimed : 50 + Math.sin(now / 900) * 34))
  const y = useTransform([time, aimY], ([now, aimed]: number[]) => (guided.current ? aimed : 24 - Math.abs(Math.sin(now / 900)) * 8))
  const lamplight = useMotionTemplate`radial-gradient(34rem circle at ${x}% ${y}%, rgb(255 211 161 / 0.5), rgb(255 122 102 / 0.16) 45%, transparent 72%)`

  function follow(event: PointerEvent<HTMLElement>) {
    if (still || event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    aimX.set(((event.clientX - box.x) / box.width) * 100)
    aimY.set(((event.clientY - box.y) / box.height) * 100)
    guided.current = true
  }

  return (
    <section
      id="services"
      aria-labelledby="services-title"
      onPointerMove={follow}
      onPointerLeave={() => (guided.current = false)}
      className={`relative isolate overflow-x-clip py-20 transition-colors duration-1000 motion-reduce:transition-none lg:py-32 ${
        bright ? 'bg-white text-ink' : 'bg-ink text-white [&_:focus-visible]:outline-white'
      }`}
    >
      {!still && (
        <motion.div
          aria-hidden="true"
          style={{ backgroundImage: lamplight }}
          className={`absolute inset-0 -z-10 transition-opacity duration-1000 ${bright ? 'opacity-0' : ''}`}
        />
      )}
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2 id="services-title" className="type-headline text-display">
          What do you need done?
        </h2>
        <div className="mt-10 lg:mt-14">
          <ServiceGrid quoteHref="#quote" onChoose={onChoose} onAllLit={setAllLit} />
        </div>
      </div>
    </section>
  )
}
