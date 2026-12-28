import { motion, type TargetAndTransition } from 'motion/react'

// Each drawing shows its fault happening while `live` is on.

export type ArtProps = { live: boolean }

const loop = (animation: TargetAndTransition, duration: number, delay = 0): TargetAndTransition => ({
  ...animation,
  transition: { duration, delay, repeat: Infinity, ease: 'easeInOut' },
})

export function FlickerArt({ live }: ArtProps) {
  // Uneven dips, kept slow enough to be safe for people sensitive to flashing.
  const unsteady = live ? loop({ opacity: [1, 0.35, 0.9, 0.9, 0.15, 1, 1] }, 2.6) : { opacity: 0.35 }
  return (
    <>
      <motion.circle cx="100" cy="92" r="66" className="fill-glow/20" animate={unsteady} />
      <path d="M100 -200 V38" strokeWidth="4" className="stroke-line" />
      <rect x="88" y="34" width="24" height="20" rx="4" className="fill-line" />
      <path d="M100 52 c26 0 40 18 40 38 c0 24 -18 40 -40 40 c-22 0 -40 -16 -40 -40 c0 -20 14 -38 40 -38Z" className="fill-muted" />
      <motion.path d="M100 52 c26 0 40 18 40 38 c0 24 -18 40 -40 40 c-22 0 -40 -16 -40 -40 c0 -20 14 -38 40 -38Z" className="fill-glow" animate={unsteady} />
      <path d="M84 94 l8 -14 l8 18 l8 -18 l8 14" fill="none" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" className="stroke-accent-dark" />
    </>
  )
}

export function ScorchArt({ live }: ArtProps) {
  return (
    <>
      <rect x="50" y="26" width="100" height="100" rx="14" className="fill-white" />
      <circle cx="100" cy="76" r="33" className="fill-panel" />
      <motion.g
        style={{ transformOrigin: '113px 76px' }}
        initial={false}
        animate={live ? { scale: [0.3, 1.15], transition: { duration: 2.2, ease: 'easeOut' } } : { scale: 0.6 }}
      >
        <ellipse cx="120" cy="66" rx="27" ry="34" transform="rotate(28 120 66)" className="fill-muted/40" />
        <ellipse cx="117" cy="70" rx="17" ry="22" transform="rotate(28 117 70)" className="fill-ink/60" />
      </motion.g>
      <circle cx="87" cy="76" r="5" className="fill-ink" />
      <circle cx="113" cy="76" r="6" className="fill-ink" />
      {['M112 58 q-12 -16 0 -30 q12 -14 0 -30', 'M126 52 q-10 -14 2 -26 q10 -12 0 -26', 'M99 54 q-12 -12 -2 -24 q8 -12 0 -24'].map((smoke, index) => (
        <motion.path
          key={smoke}
          d={smoke}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          className="stroke-ink"
          initial={{ opacity: 0 }}
          animate={live ? loop({ opacity: [0, 0.5, 0], y: [14, -14] }, 2.4, 0.7 + index * 0.7) : { opacity: 0, y: 0 }}
        />
      ))}
    </>
  )
}

export function OverloadArt({ live }: ArtProps) {
  return (
    <>
      <path d="M-120 128 q130 20 174 -24" fill="none" strokeWidth="6" className="stroke-line" />
      <motion.rect x="26" y="66" width="156" height="58" rx="20" className="fill-accent" animate={live ? loop({ opacity: [0.15, 0.75, 0.15] }, 1.9) : { opacity: 0 }} />
      <rect x="38" y="78" width="132" height="34" rx="10" className="fill-white" />
      {[62, 104, 146].map((x, index) => (
        <motion.g key={x} animate={live ? loop({ y: [0, -3, 0, -1.5, 0] }, 0.7, index * 0.2) : { y: 0 }}>
          <path d={`M${x} 52 C${x} 10 ${x + (index - 1) * 60} 0 ${x + (index - 1) * 80} -120`} fill="none" strokeWidth="6" className="stroke-accent" />
          <rect x={x - 14} y="48" width="28" height="38" rx="6" className="fill-accent" />
        </motion.g>
      ))}
    </>
  )
}

export function BuzzArt({ live }: ArtProps) {
  return (
    <>
      {['M42 56 q-12 20 0 40 M158 56 q12 20 0 40', 'M26 46 q-20 30 0 60 M174 46 q20 30 0 60', 'M10 36 q-28 40 0 80 M190 36 q28 40 0 80'].map((wave, index) => (
        <motion.path
          key={wave}
          d={wave}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          className="stroke-accent-dark"
          initial={false}
          animate={live ? loop({ opacity: [0, 1, 0] }, 1.2, index * 0.2) : { opacity: index === 0 ? 1 : 0 }}
        />
      ))}
      <motion.g animate={live ? { x: [0, -1.6, 1.6, -1.2, 1.2, 0], transition: { duration: 0.22, repeat: Infinity, repeatDelay: 0.35 } } : { x: 0 }}>
        <rect x="56" y="24" width="88" height="104" rx="14" className="fill-white" />
        <rect x="80" y="44" width="40" height="64" rx="6" className="fill-line" />
        <path d="M80 50 q0 -6 6 -6 h28 q6 0 6 6 v26 h-40Z" className="fill-panel" />
      </motion.g>
    </>
  )
}
