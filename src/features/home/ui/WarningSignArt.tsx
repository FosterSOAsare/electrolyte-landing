import { motion, useReducedMotion, type TargetAndTransition } from 'motion/react'

// Each sign is two renders of one 3D model, calm and faulty, laid on top of each other.
// Fading between them shows the fault happening. The images come from design/signs/signs.py.

export type ArtProps = { live: boolean }

const loop = (animation: TargetAndTransition, duration: number, repeatDelay = 0): TargetAndTransition => ({
  ...animation,
  transition: { duration, repeatDelay, repeat: Infinity, ease: 'easeInOut' },
})

type ModelProps = { name: string; fault: TargetAndTransition }

function Model({ name, fault }: ModelProps) {
  const image = { width: 720, height: 720, alt: '', loading: 'lazy', className: 'absolute inset-0 size-full' } as const
  return (
    <>
      <img src={`/signs/${name}-calm.webp`} {...image} />
      <motion.img src={`/signs/${name}-fault.webp`} {...image} initial={false} animate={fault} />
    </>
  )
}

/** Soft puffs that drift up from a point given in percentages of the picture. */
function Smoke({ live, left, top, colour }: ArtProps & { left: string; top: string; colour: string }) {
  if (!live) return null
  return [0, 1, 2, 3].map((puff) => (
    <motion.span
      key={puff}
      style={{ left, top }}
      className={`absolute size-[16%] rounded-full blur-md ${colour}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 0.4, 0], y: ['0%', '-330%'], x: ['-50%', puff % 2 ? '10%' : '-120%'], scale: [0.5, 2.1] }}
      transition={{ duration: 3.4, delay: 0.8 + puff * 0.85, repeat: Infinity, ease: 'easeOut' }}
    />
  ))
}

export function FlickerArt({ live }: ArtProps) {
  // Uneven dips, kept slow enough to be safe for people sensitive to flashing.
  const unsteady = live ? loop({ opacity: [1, 0.25, 0.95, 0.95, 0.05, 1, 1] }, 2.6) : { opacity: 0 }
  return (
    <>
      <motion.span
        className="absolute inset-[-12%] top-[14%] rounded-full bg-[radial-gradient(closest-side,rgb(255_190_120/0.5),transparent)]"
        initial={false}
        animate={unsteady}
      />
      {/* carries the cord on past the top of the picture, in the colours it was rendered in */}
      <span className="absolute bottom-[99.5%] left-1/2 h-[60rem] w-[1.95%] -translate-x-1/2 bg-linear-to-r from-[#bfb3b3] via-[#bdb0ab] to-[#a58e95]" />
      <Model name="bulb" fault={unsteady} />
    </>
  )
}

export function ScorchArt({ live }: ArtProps) {
  return (
    <>
      <Model name="socket" fault={live ? { opacity: [0, 1], transition: { duration: 2.4, ease: 'easeIn' } } : { opacity: 1 }} />
      <Smoke live={live} left="60%" top="40%" colour="bg-ink" />
    </>
  )
}

export function OverloadArt({ live }: ArtProps) {
  return (
    <>
      <motion.span
        className="absolute inset-x-[8%] top-[30%] h-[60%] rounded-full bg-[radial-gradient(closest-side,rgb(255_90_50/0.55),transparent)]"
        initial={false}
        animate={live ? loop({ opacity: [0.15, 1, 0.15] }, 2.2) : { opacity: 0 }}
      />
      <Model name="leads" fault={live ? loop({ opacity: [0.15, 1, 0.15] }, 2.2) : { opacity: 0.6 }} />
      <Smoke live={live} left="46%" top="34%" colour="bg-muted" />
    </>
  )
}

export function BuzzArt({ live }: ArtProps) {
  const still = useReducedMotion()
  return (
    <motion.div
      className="absolute inset-0"
      animate={live && !still ? { x: [0, -2, 2, -1.5, 1.5, 0], rotate: [0, -0.5, 0.5, -0.3, 0.3, 0], transition: { duration: 0.24, repeat: Infinity, repeatDelay: 0.5 } } : { x: 0, rotate: 0 }}
    >
      <Model name="switch" fault={live ? loop({ opacity: [0, 1, 0.3, 1, 0] }, 0.9, 0.7) : { opacity: 0 }} />
    </motion.div>
  )
}
