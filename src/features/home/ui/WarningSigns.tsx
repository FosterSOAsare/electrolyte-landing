import {
  easeInOut,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { useRef, useState, type ComponentType, type PointerEvent } from 'react'
import { useReplay } from '../../shared/ui/useReplay'
import { BuzzArt, FlickerArt, OverloadArt, ScorchArt, type ArtProps } from './WarningSignArt'

type Sign = { title: string; text: string; advice: string; Art: ComponentType<ArtProps>; colours: string }

const signs: Sign[] = [
  {
    title: 'Lights that flicker',
    text: 'If a new bulb flickers too, the fitting or the wiring could be loose.',
    advice: 'Leave it switched off until it has been checked.',
    Art: FlickerArt,
    colours: 'bg-brand text-white [&_:focus-visible]:outline-white',
  },
  {
    title: 'Marks around a socket',
    text: 'Brown or black marks mean it has been too hot.',
    advice: 'Stop using it.',
    Art: ScorchArt,
    colours: 'bg-accent text-ink',
  },
  {
    title: 'Too many extension leads',
    text: 'Leads plugged into leads can overheat.',
    advice: 'Extra sockets fix that.',
    Art: OverloadArt,
    colours: 'bg-ink text-white [&_:focus-visible]:outline-white',
  },
  {
    title: 'Buzzing or crackling',
    text: 'Switches and sockets should be silent. A noise can mean a loose wire.',
    advice: 'Stop using it until it has been checked.',
    Art: BuzzArt,
    colours: 'bg-glow text-ink',
  },
]

// How far through the section each quarter turn starts and ends. The carousel rests in between.
const scrolled = [0, 0.1, 0.26, 0.38, 0.54, 0.66, 0.82, 1]
const turned = [0, 0, 1, 1, 2, 2, 3, 3]
const rests = [0.05, 0.32, 0.6, 0.9]

const ease = 'duration-600 ease-[cubic-bezier(0.3,0,0.1,1)] motion-reduce:transition-none'

type ModelProps = {
  sign: Sign
  index: number
  turn: MotionValue<number>
  leanX: MotionValue<number>
  leanY: MotionValue<number>
  live: boolean
  onChoose: () => void
}

/** One model on the carousel. Its place, size and angle all follow how far the carousel has turned. */
function Model({ sign: { Art }, index, turn, leanX, leanY, live, onChoose }: ModelProps) {
  const angle = useTransform(turn, (value) => ((index - value) * Math.PI) / 2)
  // Depth runs from 1 at the front to -1 at the back.
  const depth = useTransform(angle, Math.cos)
  const left = useTransform(() => `${50 + Math.sin(angle.get()) * 35 + Math.max(0, -depth.get()) * 18}%`)
  const top = useTransform(depth, (near) => `${40 + 19.5 * near - 3.5 * near * near}%`)
  const scale = useTransform(depth, (near) => (near > 0 ? 0.36 + 0.64 * near ** 1.3 : 0.36 + 0.12 * near))
  const zIndex = useTransform(depth, (near) => Math.round(near * 10) + 10)
  const rotateY = useTransform(() => leanY.get() + Math.sin(angle.get()) * -38)

  return (
    <motion.div
      style={{ left, top, scale, zIndex, rotateX: leanX, rotateY, x: '-50%', y: '-50%' }}
      onClick={onChoose}
      className="absolute aspect-square w-[min(66cqw,80cqh,34rem)] md:w-[min(72cqw,86cqh,34rem)] cursor-pointer"
    >
      <Art live={live} />
    </motion.div>
  )
}

/** The section stays put while the page scrolls, and scrolling turns a carousel of four 3D models. */
export function WarningSigns() {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(0)
  const onScreen = useReplay(stage, 0.3)
  const still = useReducedMotion()

  const { scrollYProgress: arriving } = useScroll({ target: section, offset: ['start end', 'start start'] })
  const { scrollYProgress: through } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const quarter = useTransform(through, scrolled, turned, { ease: easeInOut })
  // The carousel is already turning as the section comes into view.
  const aim = useTransform(() => (still ? Math.round(quarter.get()) : quarter.get() - (1 - arriving.get()) * 0.8))
  const smooth = useSpring(aim, { stiffness: 140, damping: 26 })
  const turn = still ? aim : smooth
  useMotionValueEvent(turn, 'change', (value) => setOpen(Math.min(signs.length - 1, Math.max(0, Math.round(value)))))

  const goTo = (index: number) => {
    if (!section.current) return
    const { top, height } = section.current.getBoundingClientRect()
    scrollTo({ top: scrollY + top + (height - innerHeight) * rests[index], behavior: still ? 'instant' : 'smooth' })
  }

  // The models lean towards the mouse, which gives the flat renders some depth.
  const leanX = useSpring(useMotionValue(0), { stiffness: 90, damping: 16 })
  const leanY = useSpring(useMotionValue(0), { stiffness: 90, damping: 16 })
  const lean = (event: PointerEvent<HTMLElement>) => {
    if (still || event.pointerType !== 'mouse' || !stage.current) return
    const { left, top, width, height } = stage.current.getBoundingClientRect()
    leanY.set(Math.max(-1, Math.min(1, (event.clientX - left) / width - 0.5)) * 22)
    leanX.set(Math.max(-1, Math.min(1, (event.clientY - top) / height - 0.5)) * -14)
  }
  const settle = () => {
    leanX.set(0)
    leanY.set(0)
  }

  return (
    <section ref={section} id="warning-signs" aria-labelledby="warning-signs-title" className="relative h-[340dvh]">
      <div
        onPointerMove={lean}
        onPointerLeave={settle}
        className={`sticky top-0 h-dvh overflow-hidden transition-colors duration-700 motion-reduce:transition-none ${signs[open].colours}`}
      >
        <div className="mx-auto flex h-full max-w-7xl flex-col px-5 pt-(--header) pb-[5.25rem] sm:px-8 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-[1fr_auto_auto_1fr] md:gap-x-10 md:pb-0">
          <h2 id="warning-signs-title" className="type-headline relative z-20 text-[min(1.85rem,7.8vw)] leading-[1.05] text-balance md:col-start-1 md:text-display md:row-start-2">
            Four signs your wiring needs a look
          </h2>

          <div
            ref={stage}
            aria-hidden="true"
            style={{ perspective: 1100 }}
            className="[container-type:size] relative -mx-5 min-h-0 flex-1 mask-[linear-gradient(transparent,black_7%)] select-none sm:-mx-8 md:col-start-2 md:row-span-4 md:row-start-1 md:mx-0 md:my-auto md:h-[min(42rem,100%)] md:mask-none"
          >
            {signs.map((sign, index) => (
              <Model
                key={sign.title}
                sign={sign}
                index={index}
                turn={turn}
                leanX={leanX}
                leanY={leanY}
                live={index === open && onScreen && !still}
                onChoose={() => goTo(index)}
              />
            ))}
          </div>

          {/* Large screens list all four signs. Smaller ones show the current sign only. */}
          <ul className="relative z-20 grid md:col-start-1 md:row-start-3 md:mt-6 roomy:block roomy:min-h-[23rem]">
            {signs.map(({ title, text, advice }, index) => {
              const active = index === open
              return (
                <li
                  key={title}
                  className={`col-start-1 row-start-1 transition-opacity motion-reduce:transition-none roomy:pointer-events-auto roomy:opacity-100 ${active ? 'delay-200 duration-300' : 'pointer-events-none opacity-0 duration-200'}`}
                >
                  <h3>
                    <button
                      type="button"
                      aria-expanded={active}
                      aria-controls={`warning-sign-${index}`}
                      onClick={() => goTo(index)}
                      onFocus={(event) => event.currentTarget.matches(':focus-visible') && goTo(index)}
                      className={`type-headline block origin-left cursor-pointer py-1.5 text-left text-xl leading-tight md:py-2.5 transition-[scale,opacity] sm:text-2xl lg:py-3 xl:text-[1.75rem] ${ease} ${
                        active ? 'roomy:scale-115' : 'roomy:opacity-75 roomy:hover:opacity-100'
                      }`}
                    >
                      {title}
                    </button>
                  </h3>
                  <div
                    id={`warning-sign-${index}`}
                    className={`grid transition-[grid-template-rows,opacity,visibility] ${ease} ${
                      active ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[1fr] roomy:grid-rows-[0fr] roomy:opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-[36ch] pb-3 text-base sm:text-lg md:pb-4 lg:pt-1 lg:text-xl">
                        {text} <strong className="font-bold">{advice}</strong>
                      </p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
