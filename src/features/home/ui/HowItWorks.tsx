import { motion, MotionConfig, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { FixedScene, ProblemScene, QuoteScene, type SceneProps } from './HowItWorksScenes'

type Step = {
  title: string
  text: string
  Scene: ComponentType<SceneProps>
  card: string
  /** Where the scene sits inside the card on large screens. */
  stage: string
  shade?: boolean
  /** A 3D object and a helpful extra, for the space above and below the text on large screens. */
  aside?: { image: string; lead: string; points: string[] }
}

const steps: Step[] = [
  {
    title: 'Show us the problem',
    text: 'Send a photo or call. We will tell you what to do next.',
    Scene: ProblemScene,
    card: 'bg-accent text-ink',
    stage: 'lg:left-[44%]',
    aside: {
      image: '/cards/phone.webp',
      lead: 'Good things to tell us',
      points: ['What stopped', 'Since when', 'Your postcode'],
    },
  },
  {
    title: 'Say yes to the price',
    text: 'You get one total. Nothing starts until you agree.',
    Scene: QuoteScene,
    card: 'bg-brand text-white',
    stage: 'lg:left-[44%]',
    aside: {
      image: '/cards/toolbox.webp',
      lead: 'If we find something else',
      points: ['We show you', 'New price', 'You decide'],
    },
  },
  {
    title: 'Enjoy the light',
    text: 'We fix it, test it, and show you what we did.',
    Scene: FixedScene,
    card: 'bg-ink text-white',
    stage: 'lg:left-0',
    shade: true,
  },
]

/** How much of a card can be seen, from 0 to 1, leaving out what the next card covers. */
function visibleShare(card: HTMLElement) {
  const { top, bottom, height } = card.getBoundingClientRect()
  const coveredFrom = card.nextElementSibling?.getBoundingClientRect().top ?? Infinity
  return (Math.min(bottom, coveredFrom, innerHeight) - Math.max(top, 0)) / height
}

type StepCardProps = { step: Step; index: number; progress: MotionValue<number> }

function StepCard({ step: { title, text, Scene, card, stage, shade, aside }, index, progress }: StepCardProps) {
  const slot = useRef<HTMLLIElement>(null)
  const [playing, setPlaying] = useState(false)
  const { scrollY } = useScroll()

  // The scene plays once half the card shows, and rewinds only when no more than its edge is left.
  const check = useCallback(() => {
    if (!slot.current) return
    const share = visibleShare(slot.current)
    if (share >= 0.5) setPlaying(true)
    else if (share <= 0.06) setPlaying(false)
  }, [])
  useMotionValueEvent(scrollY, 'change', check)
  useEffect(check, [check])

  // Each card stops a little lower than the one before, so the edges of the earlier cards stay visible.
  // The bottom margin makes the whole stack let go at the same moment.
  const covering = steps.length - 1 - index
  const still = useReducedMotion()
  const scale = useTransform(progress, [index / steps.length, 1], [1, still ? 1 : 1 - covering * 0.04])

  return (
    <li
      ref={slot}
      className="[@media(min-height:40rem)]:sticky"
      style={{
        top: `calc(var(--header) + (100svh - var(--header) - var(--bar) - var(--card) - ${steps.length - 1} * var(--peek)) / 2 + ${index} * var(--peek))`,
        marginBottom: `calc(${covering} * var(--peek))`,
      }}
    >
      <motion.div
        style={{ scale }}
        className={`relative flex h-(--card) origin-top flex-col overflow-hidden rounded-3xl lg:justify-end ${card}`}
      >
        <div className={`relative order-2 min-h-0 flex-1 lg:absolute lg:inset-y-0 lg:right-0 ${stage}`}>
          <Scene playing={playing} />
        </div>
        {shade && (
          <div className="absolute inset-y-0 left-0 hidden w-3/5 bg-linear-to-r from-ink/90 via-ink/45 to-ink/0 lg:block" />
        )}
        <div className={`relative order-1 p-5 sm:p-10 lg:max-w-[46%] lg:p-12 ${aside ? 'lg:flex lg:h-full lg:flex-col' : ''}`}>
          {aside && (
            <motion.div
              initial={false}
              animate={playing ? { opacity: 1, x: 0, y: 0, rotate: 0 } : { opacity: 0, x: -90, y: 70, rotate: -14 }}
              transition={playing ? { type: 'spring', stiffness: 120, damping: 13, delay: 0.15 } : { duration: 0 }}
              className="hidden min-h-0 flex-1 lg:-mt-8 lg:-ml-5 lg:block"
            >
              <img src={aside.image} width={1100} height={748} alt="" loading="lazy" className="size-full object-contain object-left" />
            </motion.div>
          )}
          <h3 className={`type-headline leading-none text-balance ${aside ? 'text-[clamp(2.1rem,3.9vw,3.5rem)]' : 'text-[clamp(2.1rem,4.6vw,4.25rem)]'}`}>{title}</h3>
          <p className="mt-3 max-w-[30ch] text-lg text-balance lg:mt-4 lg:text-xl">{text}</p>
          {aside && (
            <div className="mt-5 hidden lg:block">
              <p className="font-bold">{aside.lead}</p>
              <ul className="mt-2.5 flex gap-2">
                {aside.points.map((point, order) => (
                  <motion.li
                    key={point}
                    initial={false}
                    animate={playing ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.7 }}
                    transition={playing ? { type: 'spring', stiffness: 320, damping: 20, delay: 0.6 + order * 0.14 } : { duration: 0 }}
                    className="rounded-full bg-white px-3.5 py-1.5 font-medium whitespace-nowrap text-ink"
                  >
                    {point}
                  </motion.li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </motion.div>
    </li>
  )
}

/**
 * Three cards that pile up as the visitor scrolls.
 * --card is the card height, --peek the visible edge of each covered card, --bar the space for the phone call bar.
 */
export function HowItWorks() {
  const list = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: list, offset: ['start start', 'end end'] })

  return (
    <MotionConfig reducedMotion="user">
      <section id="how-it-works" aria-labelledby="how-it-works-title" className="py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h2 id="how-it-works-title" className="type-headline max-w-[18ch] text-display text-balance">
            You'll know the price before we start
          </h2>
          <ol ref={list} className="mt-10 flex flex-col gap-6 [--bar:4.75rem] [--card:clamp(31rem,100svh_-_12.5rem,39rem)] [--peek:0.75rem] lg:mt-14 lg:[--bar:0rem] lg:[--card:clamp(31rem,100svh_-_9.5rem,40rem)] lg:[--peek:1.75rem] [@media(min-height:40rem)]:gap-[30svh] [@media(min-height:40rem)]:after:content-['']">
            {steps.map((step, index) => (
              <StepCard key={step.title} step={step} index={index} progress={scrollYProgress} />
            ))}
          </ol>
        </div>
      </section>
    </MotionConfig>
  )
}
