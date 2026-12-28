import { Phone } from 'lucide-react'
import { AnimatePresence, motion, MotionConfig, useAnimate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { business } from '../../shared/data/business'
import { Button } from '../../shared/ui/Button'
import { useReplay } from '../../shared/ui/useReplay'
import { BreakerSwitch } from './BreakerSwitch'

const faults = [
  {
    label: 'Everything is off',
    title: 'Check the street first',
    advice:
      "If your neighbours are dark too, it's a local power cut, so contact your network operator. If it's only you, look for a main switch that has dropped on your fuse board.",
    next: "Call us if the main switch won't stay on.",
  },
  {
    label: 'One room is off',
    title: 'Find the switch that dropped',
    advice: 'Look for one switch that sits lower than the rest. Unplug everything in that room, then push the switch up once.',
    next: 'If it drops again, leave it off and call us.',
  },
  {
    label: 'It keeps tripping',
    title: 'Leave that switch off',
    advice: 'Something on that circuit is faulty. It could be an appliance or the wiring, so unplug what you can and stop resetting it.',
    next: 'Call us and we can test the circuit.',
  },
  {
    label: 'Sparks or burning',
    title: "Don't touch it",
    advice:
      "Turn off the main switch if it's safe to reach. If you see smoke or fire, get everyone out and call the emergency services first.",
    next: "Once you're safe, call us. Keep the power off until it's been checked.",
  },
]

/** The fuse board door swings open and the switches click on. Choosing one trips it and swaps the advice. */
export function FaultFinder() {
  const [selected, setSelected] = useState(1)
  const fault = faults[selected]
  const board = useRef<HTMLDivElement>(null)
  const [switches, shake] = useAnimate<HTMLDivElement>()
  const still = useReducedMotion()
  const open = useReplay(board, 0.45)
  const [switchedOn, setSwitchedOn] = useState(still ? faults.length : 0)

  useEffect(() => {
    if (still) return
    if (!open) {
      setSwitchedOn(0)
      return
    }
    const timers = faults.map((_, index) => setTimeout(() => setSwitchedOn(index + 1), 1350 + index * 170))
    return () => timers.forEach(clearTimeout)
  }, [open, still])

  function choose(index: number) {
    setSelected(index)
    if (!still) shake(switches.current, { x: [0, -5, 4, -2, 0] }, { duration: 0.3 })
  }

  return (
    <MotionConfig reducedMotion="user">
      <div ref={board} className="grid overflow-hidden rounded-3xl bg-white text-ink lg:grid-cols-2">
        <div className="relative perspective-[1400px]">
          <div
            ref={switches}
            role="group"
            aria-label="What's wrong?"
            className="grid h-full grid-cols-4 content-center gap-2 bg-panel p-5 py-10 sm:gap-4 sm:p-12"
          >
            {faults.map(({ label }, index) => (
              <BreakerSwitch
                key={label}
                label={label}
                tripped={index === selected}
                powered={index < switchedOn}
                onSelect={() => choose(index)}
              />
            ))}
          </div>
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={open ? { rotateY: -88, opacity: [1, 1, 0] } : { rotateY: 0, opacity: 1 }}
            transition={
              open
                ? { duration: 1.5, delay: 0.3, ease: [0.45, 0, 0.55, 1], opacity: { duration: 1.5, delay: 0.3, times: [0, 0.88, 1] } }
                : { duration: 0 }
            }
            className="pointer-events-none absolute inset-0 flex origin-left items-center justify-end bg-line p-6 shadow-[inset_0_0_0_10px_var(--color-white)]"
          >
            <span className="h-20 w-4 rounded-full bg-ink" />
          </motion.div>
        </div>
        <div className="flex min-h-96 flex-col items-start justify-center p-7 sm:p-12 lg:p-14">
          <div aria-live="polite" className="w-full">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={selected} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.2, ease: 'easeOut' }}>
                <h3 className="type-headline text-title">{fault.title}</h3>
                <p className="mt-4 text-lg">{fault.advice}</p>
                <p className="mt-4 text-lg font-semibold">{fault.next}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <Button href={business.phoneHref} icon={Phone} className="mt-8">
            Call {business.phone}
          </Button>
        </div>
      </div>
    </MotionConfig>
  )
}
