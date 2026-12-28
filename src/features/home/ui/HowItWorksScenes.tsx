import { Check } from 'lucide-react'
import { motion, type Variants } from 'motion/react'
import type { ReactNode } from 'react'
import { photos } from '../../shared/data/photos'

// Each scene plays when `playing` turns on and rewinds when it turns off. They illustrate the steps,
// so they are hidden from screen readers, which get the step text instead.

const scene: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.38, delayChildren: 0.2 } } }
const spring = { type: 'spring', stiffness: 260, damping: 24 } as const

export type SceneProps = { playing: boolean }

function Scene({ playing, children, className }: SceneProps & { children: ReactNode; className: string }) {
  return (
    <motion.div
      aria-hidden="true"
      variants={scene}
      initial="hidden"
      animate={playing ? 'shown' : 'hidden'}
      className={`absolute inset-0 ${className}`}
    >
      {children}
    </motion.div>
  )
}

const breakers = [0, 1, 2, 3, 4]
const TRIPPED = 3

// Camera corners: they start around the whole board and close in on the tripped switch.
const corners = [
  { d: 'M0 34 V10 Q0 0 10 0 H34', from: { x: 14, y: 14 }, to: { x: 312, y: 84 } },
  { d: 'M-34 0 H-10 Q0 0 0 10 V34', from: { x: 546, y: 14 }, to: { x: 420, y: 84 } },
  { d: 'M0 -34 V-10 Q0 0 10 0 H34', from: { x: 14, y: 346 }, to: { x: 312, y: 276 } },
  { d: 'M-34 0 H-10 Q0 0 0 -10 V-34', from: { x: 546, y: 346 }, to: { x: 420, y: 276 } },
]

const bubble = (delay: number): Variants => ({
  hidden: { opacity: 0, y: 28, scale: 0.8 },
  shown: { opacity: 1, y: 0, scale: 1, transition: { ...spring, delay } },
})

/** A switch trips, the customer photographs it and sends it. */
export function ProblemScene({ playing }: SceneProps) {
  return (
    <Scene playing={playing} className="flex flex-col items-center justify-center px-5 pb-5 lg:p-12">
      <svg viewBox="0 0 560 360" className="block min-h-0 w-full max-w-2xl shrink">
        <rect x="30" y="30" width="500" height="300" rx="26" className="fill-white" />
        <rect x="56" y="72" width="448" height="216" rx="14" className="fill-line" />
        {breakers.map((index) => {
          const x = 70 + index * 86
          const trips = index === TRIPPED
          return (
            <g key={index}>
              <rect x={x} y="88" width="76" height="184" rx="8" className="fill-panel" />
              <rect x={x + 20} y="122" width="36" height="96" rx="8" className="fill-ink" />
              <motion.rect
                x={x + 24}
                y="126"
                width="28"
                height="42"
                rx="6"
                className={trips ? 'fill-accent' : 'fill-white'}
                variants={trips ? { hidden: { y: 0 }, shown: { y: 46, transition: { type: 'spring', stiffness: 700, damping: 22, delay: 0.7 } } } : undefined}
              />
              <rect x={x + 22} y="238" width="32" height="8" rx="4" className="fill-line" />
            </g>
          )
        })}
        {corners.map(({ d, from, to }) => (
          <motion.path
            key={d}
            d={d}
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            className="stroke-brand"
            variants={{
              hidden: { ...from, opacity: 0 },
              shown: { ...to, opacity: 1, transition: { duration: 0.6, ease: [0.3, 0, 0.1, 1], delay: 1.25, opacity: { duration: 0.2, delay: 1 } } },
            }}
          />
        ))}
        {/* camera flash */}
        <motion.rect
          x="30"
          y="30"
          width="500"
          height="300"
          rx="26"
          className="fill-white"
          variants={{ hidden: { opacity: 0 }, shown: { opacity: [0, 0.9, 0], transition: { duration: 0.45, delay: 2 } } }}
        />
      </svg>
      <div className="-mt-3 flex w-full max-w-2xl flex-col gap-2.5 text-base font-medium sm:text-xl lg:-mt-6 lg:gap-3">
        <motion.p variants={bubble(2.4)} className="origin-bottom-right self-end rounded-3xl rounded-br-md bg-brand px-5 py-3 text-white">
          This one keeps tripping.
        </motion.p>
        <motion.p variants={bubble(3.2)} className="origin-bottom-left self-start rounded-3xl rounded-bl-md bg-white px-5 py-3 text-ink">
          Leave it off. We'll call you now.
        </motion.p>
      </div>
    </Scene>
  )
}

const quoteLines = ['Labour', 'Parts', 'Testing']

export function QuoteScene({ playing }: SceneProps) {
  return (
    <Scene playing={playing} className="flex items-center justify-center px-5 pb-5 lg:p-6">
      <motion.div
        variants={{
          hidden: { opacity: 0, y: 160, rotate: 9 },
          shown: {
            opacity: 1,
            y: 0,
            rotate: -2.5,
            transition: { type: 'spring', stiffness: 130, damping: 18, staggerChildren: 0.3, delayChildren: 0.45 },
          },
        }}
        className="relative w-full max-w-md rounded-lg bg-white p-5 text-ink shadow-[0_30px_70px_rgb(0_0_0/0.4)] sm:p-9"
      >
        <p className="type-headline text-title">Your quote</p>
        <ul className="mt-2 sm:mt-5">
          {quoteLines.map((line) => (
            <motion.li
              key={line}
              variants={{ hidden: { opacity: 0, x: -18 }, shown: { opacity: 1, x: 0, transition: { ...spring, delayChildren: 0.12 } } }}
              className="flex items-center justify-between border-b border-line py-2 text-lg sm:py-3"
            >
              {line}
              <motion.span
                variants={{ hidden: { scale: 0 }, shown: { scale: 1, transition: { type: 'spring', stiffness: 500, damping: 18 } } }}
                className="flex size-7 items-center justify-center rounded-full bg-brand text-white"
              >
                <Check className="size-4" strokeWidth={3} />
              </motion.span>
            </motion.li>
          ))}
        </ul>
        <motion.div
          variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }}
          className="mt-3 flex items-center justify-between gap-4 sm:mt-5"
        >
          <span className="text-heading font-semibold">One total price</span>
        </motion.div>
        <div className="relative mt-3 sm:mt-6">
          <svg viewBox="0 0 260 70" fill="none" className="w-1/2 sm:w-3/5">
            <motion.path
              d="M8 48 C22 8 40 6 34 34 C30 56 18 58 26 42 C36 22 52 26 50 42 C49 54 62 46 68 34 C70 30 74 34 72 42 C70 52 82 48 88 36 C94 24 104 28 98 42 C94 54 108 50 116 36 C126 12 140 6 134 30 C130 50 122 58 132 48 C146 34 158 28 156 42 C155 52 172 44 182 36 C196 26 214 36 246 24"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-ink"
              variants={{ hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1, transition: { pathLength: { duration: 1, ease: 'easeInOut', delay: 1.9 }, opacity: { duration: 0.05, delay: 1.9 } } } }}
            />
          </svg>
          <span className="block w-1/2 border-t-2 sm:w-3/5 border-line pt-1.5 text-sm text-muted">Your signature</span>
          <motion.span
            variants={{
              hidden: { opacity: 0, scale: 2.4, rotate: 16 },
              shown: { opacity: 1, scale: 1, rotate: 9, transition: { type: 'spring', stiffness: 420, damping: 20, delay: 3 } },
            }}
            className="type-headline absolute right-0 bottom-3 rounded-lg border-4 border-accent-dark px-3 py-1 text-xl text-danger sm:text-2xl"
          >
            Agreed
          </motion.span>
        </div>
      </motion.div>
    </Scene>
  )
}

const checks = ['Fault fixed', 'Circuit tested', 'Work shown to you']

export function FixedScene({ playing }: SceneProps) {
  return (
    <Scene playing={playing} className="bg-ink">
      <img
        src={photos.livingSpace.src}
        alt=""
        className="absolute inset-0 size-full object-cover object-[25%_50%] brightness-[0.22] saturate-50"
      />
      {/* The lit room spreads out from the pendant lamp. */}
      <motion.img
        src={photos.livingSpace.src}
        alt=""
        variants={{
          hidden: { clipPath: 'circle(0% at 32% 30%)' },
          shown: { clipPath: 'circle(130% at 32% 30%)', transition: { duration: 1.1, ease: [0.3, 0, 0.2, 1], delay: 0.35 } },
        }}
        className="absolute inset-0 size-full object-cover object-[25%_50%]"
      />
      <motion.ul
        variants={{
          hidden: { opacity: 0, y: 60 },
          shown: { opacity: 1, y: 0, transition: { ...spring, delay: 0.9, delayChildren: 1.15, staggerChildren: 0.25 } },
        }}
        className="absolute inset-x-5 bottom-5 grid gap-3 rounded-2xl bg-white p-5 text-lg font-semibold text-ink sm:inset-x-auto sm:right-8 sm:bottom-8 sm:w-72 sm:p-6"
      >
        {checks.map((check) => (
          <li key={check} className="flex items-center gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-line">
              <motion.span
                variants={{ hidden: { scale: 0 }, shown: { scale: 1, transition: { type: 'spring', stiffness: 500, damping: 18 } } }}
                className="flex size-7 items-center justify-center rounded-full bg-brand text-white"
              >
                <Check className="size-4" strokeWidth={3} />
              </motion.span>
            </span>
            {check}
          </li>
        ))}
      </motion.ul>
    </Scene>
  )
}
