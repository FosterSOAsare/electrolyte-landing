import { motion, useInView, useReducedMotion, type Variants } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { photos } from '../../shared/data/photos'
import { Button } from '../../shared/ui/Button'

const work = [
  { title: 'Shops and cafes', text: 'Display lighting, counters, and power for ovens and coffee machines.' },
  { title: 'Offices', text: 'Desk power, data cabling and lighting that is easy on the eyes.' },
  { title: 'Landlords', text: 'Safety checks, repairs between tenants, and smoke alarms.' },
]

// The dining room is lit in three overlapping zones, left to right.
const zones = [
  'linear-gradient(to right, #000 30%, transparent 46%)',
  'linear-gradient(to right, transparent 24%, #000 38%, #000 62%, transparent 76%)',
  'linear-gradient(to right, transparent 54%, #000 70%)',
]

const FIRST_LIGHT = 1.5
const zoneDelay = (index: number) => FIRST_LIGHT + index * 0.45

/** One dip on the way up, like a lamp warming up. */
const flickerOn = (delay: number): Variants => ({
  hidden: { opacity: 0 },
  shown: { opacity: [0, 0.8, 0.25, 1], transition: { duration: 0.5, times: [0, 0.2, 0.45, 1], delay } },
})

const signFace = 'type-headline flex items-center justify-center rounded-xl px-5 py-2.5 text-2xl backface-hidden sm:px-8 sm:py-4 sm:text-4xl'

/** The sign flips to Open, then the lights come on across the room. It replays each time the section comes back. */
export function BusinessWork() {
  const still = useReducedMotion()
  const section = useRef<HTMLElement>(null)
  const inFocus = useInView(section, { amount: 0.35 })
  const onScreen = useInView(section)
  const [open, setOpen] = useState(false)

  // Closing waits until the section is fully off screen, so nobody sees the lights cut out.
  useEffect(() => {
    if (inFocus) setOpen(true)
    else if (!onScreen) setOpen(false)
  }, [inFocus, onScreen])

  return (
    <motion.section
      ref={section}
      id="business"
      aria-labelledby="business-title"
      className="py-20 lg:py-32"
      initial={still ? 'shown' : 'hidden'}
      animate={still || open ? 'shown' : 'hidden'}
    >
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
        <div className="grid grid-cols-5 gap-3 sm:gap-5 lg:col-span-7">
          <div className="relative col-span-5 aspect-[16/10] overflow-hidden rounded-3xl bg-ink">
            <img
              src={photos.restaurant.src}
              alt={photos.restaurant.alt}
              className="absolute inset-0 size-full object-cover brightness-[0.2] saturate-50"
            />
            {zones.map((mask, index) => (
              <motion.img
                key={mask}
                src={photos.restaurant.src}
                alt=""
                variants={flickerOn(zoneDelay(index))}
                style={{ maskImage: mask }}
                className="absolute inset-0 size-full object-cover"
              />
            ))}
            <motion.div
              aria-hidden="true"
              className="absolute top-0 left-6 origin-top perspective-distant sm:left-10"
              variants={{
                hidden: { rotate: 0 },
                shown: { rotate: [0, 7, -5, 3, -1.5, 0], transition: { duration: 2.4, delay: 0.5, ease: 'easeInOut' } },
              }}
            >
              <div className="mx-auto flex h-10 w-3/5 justify-between sm:h-16">
                <span className="w-0.5 bg-white" />
                <span className="w-0.5 bg-white" />
              </div>
              <motion.div
                className="relative transform-3d"
                variants={{
                  hidden: { rotateY: 180 },
                  shown: { rotateY: 0, transition: { type: 'spring', stiffness: 70, damping: 13, delay: 0.5 } },
                }}
              >
                <span className={`${signFace} bg-accent text-ink`}>Open</span>
                <span className={`${signFace} absolute inset-0 rotate-y-180 bg-white text-ink max-sm:text-xl sm:text-3xl`}>Closed</span>
              </motion.div>
            </motion.div>
          </div>
          <div className="relative col-span-3 aspect-[4/3] overflow-hidden rounded-3xl bg-ink">
            <img
              src={photos.globeLights.src}
              alt={photos.globeLights.alt}
              className="absolute inset-0 size-full object-cover brightness-[0.25]"
            />
            <motion.img
              src={photos.globeLights.src}
              alt=""
              variants={flickerOn(zoneDelay(3))}
              className="absolute inset-0 size-full object-cover"
            />
          </div>
          <div className="relative col-span-2 overflow-hidden rounded-3xl bg-ink">
            <img
              src={photos.wiring.src}
              alt={photos.wiring.alt}
              className="absolute inset-0 size-full object-cover brightness-[0.25]"
            />
            <motion.img
              src={photos.wiring.src}
              alt=""
              variants={flickerOn(zoneDelay(4))}
              className="absolute inset-0 size-full object-cover"
            />
          </div>
        </div>
        <div className="self-center lg:col-span-5">
          <h2 id="business-title" className="type-headline text-display text-balance">
            Open for business, lights on
          </h2>
          {/* Each kind of business lights up with one zone of the room. */}
          <dl className="mt-10 grid gap-7">
            {work.map(({ title, text }, index) => (
              <motion.div
                key={title}
                variants={{
                  hidden: { opacity: 0.25, x: -14 },
                  shown: { opacity: 1, x: 0, transition: { duration: 0.45, ease: 'easeOut', delay: zoneDelay(index) } },
                }}
              >
                <dt className="text-heading font-semibold">{title}</dt>
                <dd className="mt-1 text-lg text-muted">{text}</dd>
              </motion.div>
            ))}
          </dl>
          <Button href="#quote" variant="secondary" className="mt-10">
            Get a business quote
          </Button>
        </div>
      </div>
    </motion.section>
  )
}
