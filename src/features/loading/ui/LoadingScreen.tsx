import { AnimatePresence, animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useEffect, useState } from 'react'

// Long enough to see the bulb come on, and never so long that one slow file keeps people out.
const SHORTEST_MS = 1500
const LONGEST_MS = 6000

type LoadingScreenProps = {
  /** What the page needs before it is shown. Called once. */
  load: () => Promise<unknown>[]
}

/**
 * A bulb hangs in the dark and brightens as the page loads, lighting up the name behind it.
 * Then its cord is pulled and the screen lifts away. index.html draws the same dark bulb first,
 * so change its position in both places.
 */
export function LoadingScreen({ load }: LoadingScreenProps) {
  const [loading, setLoading] = useState(true)
  const still = useReducedMotion()
  const [named, setNamed] = useState(false)
  const light = useMotionValue(0)
  const reach = useTransform(light, [0, 1], [14, 75])
  const beam = useMotionTemplate`radial-gradient(circle at 50% 34%, black, transparent ${reach}vmax)`

  useEffect(() => {
    let left = false
    const page = document.documentElement
    page.style.overflow = 'hidden'

    // The name waits for its font, so it never appears in another one.
    const showName = () => !left && setNamed(true)
    document.fonts.load('750 1em "Archivo Variable"').then(showName, showName)

    const tasks = load()
    let finished = 0
    const brighten = () => {
      finished += 1
      if (!left) animate(light, (finished / tasks.length) * 0.8, { duration: 0.6, ease: 'easeOut' })
    }
    const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time))
    // A file that fails must not keep the page closed.
    const loaded = Promise.all(tasks.map((task) => task.then(brighten, brighten)))

    async function open() {
      await Promise.race([Promise.all([loaded, wait(SHORTEST_MS)]), wait(LONGEST_MS)])
      if (left) return
      await animate(light, [light.get(), 0.35, 1], { duration: 0.5, times: [0, 0.35, 1] })
      if (left) return
      page.style.overflow = ''
      setLoading(false)
    }
    void open()

    return () => {
      left = true
      page.style.overflow = ''
    }
  }, [load, light])

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          role="status"
          className="fixed inset-0 z-100 overflow-hidden bg-ink"
          exit={still ? { opacity: 0 } : { y: ['0%', '3%', '-100%'] }}
          transition={still ? { duration: 0.3 } : { duration: 1, times: [0, 0.28, 1], ease: ['easeOut', [0.7, 0, 0.2, 1]] }}
        >
          <span className="sr-only">Loading Electrolyte</span>
          <div
            aria-hidden="true"
            className={`type-headline text-center text-[15.5vw] leading-none whitespace-nowrap transition-opacity duration-500 *:absolute *:inset-0 *:pt-[calc(50vh+1vw)] ${named ? '' : 'opacity-0'}`}
          >
            <span className="text-brand">Electrolyte</span>
            <motion.span style={{ opacity: light, maskImage: beam }} className="text-glow">
              Electrolyte
            </motion.span>
          </div>
          <motion.div
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 -mt-[min(24rem,70vw,48vh)] -ml-[calc(min(24rem,70vw,48vh)/2)] size-[min(24rem,70vw,48vh)] origin-[50%_-60vh]"
            animate={still ? undefined : { rotate: [0, 1.6, 0, -1.6, 0] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <motion.span
              style={{ opacity: light }}
              className="absolute inset-[-45%] top-[-20%] bg-[radial-gradient(closest-side,rgb(255_190_120/0.55),transparent)]"
            />
            <span className="absolute bottom-[99.5%] left-1/2 h-screen w-[1.95%] -translate-x-1/2 bg-linear-to-r from-[#bfb3b3] via-[#bdb0ab] to-[#a58e95]" />
            <img src="/signs/bulb-calm.webp" alt="" className="absolute inset-0 size-full" />
            <motion.img src="/signs/bulb-fault.webp" alt="" style={{ opacity: light }} className="absolute inset-0 size-full" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
