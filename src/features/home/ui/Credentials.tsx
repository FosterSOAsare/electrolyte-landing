import { motion } from 'motion/react'
import { useRef } from 'react'
import { business } from '../../shared/data/business'
import { useReplay } from '../../shared/ui/useReplay'

const reel = Array.from({ length: 20 }, (_, index) => index % 10)

/** Digits spin into place like the reels of an electricity meter. Other characters stay still. */
function MeterValue({ value, running, delay }: { value: string; running: boolean; delay: number }) {
  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="flex leading-[1.3] whitespace-pre tabular-nums">
        {[...value].map((character, index) =>
          /\d/.test(character) ? (
            <span key={index} className="h-[1.3em] overflow-hidden">
              <motion.span
                className="block"
                initial={false}
                animate={{ y: running ? `${(-(10 + Number(character)) * 100) / reel.length}%` : '0%' }}
                transition={running ? { duration: 1.5, delay: delay + index * 0.1, ease: [0.2, 0.7, 0.1, 1] } : { duration: 0 }}
              >
                {reel.map((digit, position) => (
                  <span key={position} className="block h-[1.3em]">
                    {digit}
                  </span>
                ))}
              </motion.span>
            </span>
          ) : (
            <span key={index}>{character}</span>
          ),
        )}
      </span>
    </>
  )
}

export function Credentials() {
  const strip = useRef<HTMLElement>(null)
  const running = useReplay(strip, 0.6)

  return (
    <section ref={strip} aria-label="Our credentials" className="bg-brand text-white">
      <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-x-8 gap-y-7 px-5 py-10 sm:px-8 lg:grid-cols-4">
        {business.credentials.map(({ label, value }, index) => (
          <div key={label}>
            <dt className="text-line">{label}</dt>
            <dd className="type-headline mt-1 text-title">
              <MeterValue value={value} running={running} delay={index * 0.15} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
