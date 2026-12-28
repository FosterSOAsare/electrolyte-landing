import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { useRef, useState, type PointerEvent } from 'react'
import type { Service } from '../data/services'

// Where each tile tumbles in from.
const flights = [
  { x: -45, y: 160, z: -500, rotateX: 65, rotateY: -50, rotateZ: -24 },
  { x: 50, y: 60, z: -700, rotateX: -55, rotateY: 70, rotateZ: 20 },
  { x: -60, y: 220, z: -300, rotateX: 40, rotateY: 80, rotateZ: -32 },
  { x: 0, y: 300, z: -900, rotateX: -80, rotateY: 15, rotateZ: 14 },
  { x: 60, y: 180, z: -400, rotateX: 50, rotateY: -75, rotateZ: 30 },
]

const tiltSpring = { stiffness: 220, damping: 18 }

type ServiceTileProps = {
  service: Service
  index: number
  href: string
  /** Turns off all movement for visitors who ask for less of it. */
  still: boolean
  onChoose: () => void
  /** Called when the tile lands. The tile lights up when `light` runs. */
  onLand: (light: () => void) => void
  onLiveChange: (live: boolean) => void
}

export function ServiceTile({ service, index, href, still, onChoose, onLand, onLiveChange }: ServiceTileProps) {
  const { title, description, photo, span, crop = '' } = service
  const slot = useRef<HTMLLIElement>(null)
  const landed = useRef(false)
  const [live, setLive] = useState(still)

  const flight = flights[index % flights.length]
  const { scrollYProgress } = useScroll({ target: slot, offset: ['start 100%', 'start 64%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 150, damping: 17 })
  const free = { clamp: false }
  const x = useTransform(progress, (value) => `${flight.x * (1 - value)}%`)
  const y = useTransform(progress, [0, 1], [flight.y, 0], free)
  const z = useTransform(progress, [0, 1], [flight.z, 0], free)
  const rotateX = useTransform(progress, [0, 1], [flight.rotateX, 0], free)
  const rotateY = useTransform(progress, [0, 1], [flight.rotateY, 0], free)
  const rotateZ = useTransform(progress, [0, 1], [flight.rotateZ, 0], free)

  function light(on: boolean) {
    setLive(on)
    onLiveChange(on)
  }

  useMotionValueEvent(progress, 'change', (value) => {
    if (still) return
    if (!landed.current && value > 0.94) {
      landed.current = true
      onLand(() => landed.current && light(true))
    } else if (landed.current && value < 0.2) {
      landed.current = false
      light(false)
    }
  })

  // The cursor's position over the tile, from 0 to 1.
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const tiltX = useSpring(useTransform(py, [0, 1], [11, -11]), tiltSpring)
  const tiltY = useSpring(useTransform(px, [0, 1], [-13, 13]), tiltSpring)
  const shiftX = useSpring(useTransform(px, [0, 1], [14, -14]), tiltSpring)
  const shiftY = useSpring(useTransform(py, [0, 1], [14, -14]), tiltSpring)
  const lightX = useTransform(px, (value) => `${value * 100}%`)
  const lightY = useTransform(py, (value) => `${value * 100}%`)
  const cursorLight = useMotionTemplate`radial-gradient(22rem circle at ${lightX} ${lightY}, rgb(255 211 161 / 0.5), transparent 70%)`

  function follow(event: PointerEvent<HTMLLIElement>) {
    if (still || event.pointerType !== 'mouse') return
    // Measured on the slot, which never moves, so the tilt cannot feed back into itself.
    const box = event.currentTarget.getBoundingClientRect()
    px.set((event.clientX - box.x) / box.width)
    py.set((event.clientY - box.y) / box.height)
  }

  function rest() {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <li
      ref={slot}
      className={`relative perspective-[1100px] hover:z-10 ${span}`}
      onPointerMove={follow}
      onPointerLeave={rest}
    >
      {/* A tilted link dips behind this wrapper, so the wrapper must not catch the pointer. */}
      <motion.div style={still ? undefined : { x, y, z, rotateX, rotateY, rotateZ }} className="pointer-events-none transform-3d">
        <motion.a
          href={href}
          onClick={onChoose}
          style={still ? undefined : { rotateX: tiltX, rotateY: tiltY }}
          animate={still ? undefined : { scale: live ? [1, 1.05, 1] : 1 }}
          transition={{ duration: 0.4 }}
          className="group pointer-events-auto relative flex h-72 items-end rounded-3xl text-white transform-3d sm:h-80 lg:h-96"
        >
          {/* The photo's own colours glow onto the page around the tile. */}
          <span
            aria-hidden="true"
            style={{ backgroundImage: `url(${photo.src})` }}
            className={`absolute inset-x-3 top-6 -bottom-4 -translate-z-px rounded-3xl bg-cover bg-center blur-2xl saturate-150 transition-[opacity,scale] duration-700 ${
              live ? 'opacity-55 group-hover:scale-105 group-hover:opacity-100 group-focus-visible:opacity-100' : 'opacity-0'
            }`}
          />
          <span className="absolute inset-0 overflow-hidden rounded-3xl bg-ink">
            <motion.span
              initial={false}
              animate={{ filter: live ? ['brightness(0.2)', 'brightness(1.5)', 'brightness(0.55)', 'brightness(1)'] : 'brightness(0.2)' }}
              transition={{ duration: still ? 0 : 0.6 }}
              className="absolute inset-0"
            >
              <span className={`absolute inset-0 ${crop}`}>
                <motion.img src={photo.src} alt="" style={{ x: shiftX, y: shiftY, scale: 1.1 }} className="size-full object-cover" />
              </span>
            </motion.span>
            <span className="absolute inset-0 bg-linear-to-t from-ink/95 via-ink/40 to-ink/0" />
            <motion.span
              style={{ backgroundImage: cursorLight }}
              className="absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-300 group-hover:opacity-100"
            />
            {/* While one tile is under the cursor, the others step back. */}
            <span className="absolute inset-0 bg-ink opacity-0 transition-opacity duration-400 pointer-fine:group-has-[a:hover]/grid:opacity-55 pointer-fine:group-hover:opacity-0!" />
          </span>
          <span className="relative flex w-full translate-z-10 flex-wrap items-end justify-between gap-x-6 gap-y-3 p-6 sm:p-7">
            <span>
              <span className="type-headline block text-title">{title}</span>
              <span className="mt-1 block">{description}</span>
            </span>
            <span className="flex min-h-11 items-center gap-2 rounded-full bg-white px-5 font-semibold text-ink transition-colors duration-300 group-hover:bg-accent group-focus-visible:bg-accent">
              Get a quote
              <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
            </span>
          </span>
        </motion.a>
      </motion.div>
    </li>
  )
}
