import { ArrowRight } from 'lucide-react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue, type Variants } from 'motion/react'
import { useRef, type PointerEvent } from 'react'
import { useReplay } from '../../shared/ui/useReplay'
import { ANGLES, type Service } from '../data/services'

const bouncy = { type: 'spring', stiffness: 150, damping: 13 } as const
const fade = { duration: 0.2 } as const
const swinging = { duration: 2.6, ease: 'easeInOut' } as const

// Each object arrives the way the real thing would move. `gone` is reset off screen, so nobody sees it rewind.
// The card doesn't clip, so nothing is cut off on the way in. Objects fade in instead.
const entrances: Record<Service['entrance'], { origin: string; variants: Variants }> = {
  drop: {
    origin: '50% 0%',
    variants: { gone: { y: '-45%', rotate: 0, opacity: 0 }, here: { y: '0%', rotate: [0, -8, 6, -4, 2, 0], opacity: 1, transition: { y: bouncy, rotate: swinging, opacity: fade } } },
  },
  swing: {
    origin: '0% 50%',
    variants: { gone: { rotateY: 88, opacity: 0 }, here: { rotateY: 0, opacity: 1, transition: { type: 'spring', stiffness: 70, damping: 11, opacity: fade } } },
  },
  roll: {
    origin: '50% 50%',
    variants: { gone: { x: '-45%', rotate: -300, opacity: 0 }, here: { x: '0%', rotate: 0, opacity: 1, transition: { type: 'spring', stiffness: 55, damping: 10, opacity: fade } } },
  },
  rise: {
    origin: '50% 100%',
    variants: { gone: { y: '20%', scale: 0.3, opacity: 0 }, here: { y: '0%', scale: 1, opacity: 1, transition: { ...bouncy, opacity: fade } } },
  },
  hang: {
    origin: '50% 0%',
    variants: { gone: { rotate: 36, opacity: 0 }, here: { rotate: [36, -9, 6, -3, 1, 0], opacity: 1, transition: { rotate: swinging, opacity: fade } } },
  },
}

/** The object at any angle. Neighbouring pictures are blended while it moves, so the turn has no steps. */
function TurningObject({ service: { model, size }, turn }: { service: Service; turn: MotionValue<number> }) {
  const angle = useTransform(turn, (value) => Math.min(1, Math.max(0, value)) * (ANGLES - 1))
  const near = useTransform(angle, (value) => `${(-Math.floor(value) * 100) / ANGLES}%`)
  const next = useTransform(angle, (value) => `${(-Math.ceil(value) * 100) / ANGLES}%`)
  const blend = useTransform(angle, (value) => value % 1)
  const picture = { src: model, alt: '', width: size[0] * ANGLES, height: size[1], fetchPriority: 'low', className: 'absolute top-0 left-0 h-full w-auto max-w-none' } as const

  return (
    <span className="absolute inset-0 overflow-hidden">
      <motion.img {...picture} style={{ x: near }} />
      <motion.img {...picture} style={{ x: next, opacity: blend }} />
    </span>
  )
}

type ServiceTileProps = {
  service: Service
  href: string
  /** Grid width. */
  span: string
  delay: number
  onChoose: () => void
}

/** A card with a 3D object that makes its own entrance, then turns with the scroll or with the mouse. */
export function ServiceTile({ service, href, span, delay, onChoose }: ServiceTileProps) {
  const { title, description, size, entrance, card, wide } = service
  const slot = useRef<HTMLLIElement>(null)
  const shown = useReplay(slot, 0.3)
  const still = useReducedMotion()

  // How far the object has turned, from 0 to 1. The mouse takes over from the scroll while it is on the card.
  const { scrollYProgress } = useScroll({ target: slot, offset: ['start end', 'end start'] })
  const mouse = useMotionValue(-1)
  // It aims for whole angles, so at rest it shows one sharp picture and not a blend of two.
  const aim = useTransform(() => {
    const wanted = still ? 0.3 : mouse.get() < 0 ? scrollYProgress.get() : mouse.get()
    return Math.round(wanted * (ANGLES - 1)) / (ANGLES - 1)
  })
  const turn = useSpring(aim, { stiffness: 90, damping: 19, restDelta: 0.0005 })

  function follow(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    mouse.set(Math.min(1, Math.max(0, (event.clientX - box.x) / box.width)))
  }

  const { origin, variants } = entrances[entrance]
  const hanging = origin === '50% 0%'

  return (
    <li ref={slot} className={`perspective-[1200px] ${span}`}>
      <motion.div
        initial={false}
        animate={shown ? { y: 0, rotateX: 0, opacity: 1 } : { y: 110, rotateX: -32, opacity: 0 }}
        transition={shown && !still ? { type: 'spring', stiffness: 120, damping: 16, delay } : { duration: 0 }}
        className="origin-bottom"
      >
        <a
          href={href}
          onClick={onChoose}
          onPointerMove={follow}
          onPointerLeave={() => mouse.set(-1)}
          className={`group relative flex h-60 flex-row-reverse rounded-3xl sm:h-[27rem] sm:flex-col ${wide ? 'lg:flex-row-reverse' : ''} ${card}`}
        >
          <span aria-hidden="true" className={`block min-h-0 min-w-0 flex-1 py-4 pr-4 sm:px-7 sm:pt-7 sm:pb-1 ${wide ? 'lg:py-8 lg:pr-9 lg:pl-0' : ''}`}>
            <span className="grid size-full place-items-center [container-type:size] perspective-[900px]">
              <motion.span
                data-object
                variants={variants}
                initial={false}
                animate={shown ? 'here' : 'gone'}
                transition={{ duration: 0 }}
                style={{ transformOrigin: origin, aspectRatio: size[0] / size[1], width: `min(100cqw, ${(100 * size[0]) / size[1]}cqh)` }}
                className="relative block"
              >
                {/* once it has arrived, it never hangs completely still */}
                <motion.span
                  animate={shown && !still ? (hanging ? { rotate: [0, 1.6, 0, -1.6, 0] } : { y: ['0%', '-2.5%', '0%'] }) : { rotate: 0, y: '0%' }}
                  transition={{ duration: hanging ? 5 : 4, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: origin }}
                  className="absolute inset-0"
                >
                  <span className="absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.3,1.6,0.5,1)] group-hover:scale-106 group-focus-visible:scale-106 motion-reduce:transition-none">
                    <TurningObject service={service} turn={turn} />
                  </span>
                </motion.span>
              </motion.span>
            </span>
          </span>
          <span className={`relative flex w-[54%] shrink-0 flex-col justify-end p-5 sm:w-full sm:p-7 ${wide ? 'lg:w-[41%]' : ''}`}>
            <span className="type-headline block text-title">{title}</span>
            <span className="mt-1 block sm:text-lg">{description}</span>
            <span className="mt-3 flex min-h-11 w-fit items-center gap-2 rounded-full bg-white px-4 font-semibold whitespace-nowrap text-ink sm:mt-4 sm:px-5">
              Get a quote
              <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
            </span>
          </span>
        </a>
      </motion.div>
    </li>
  )
}
