import { motion } from 'motion/react'
import { useLayoutEffect, useRef, useState } from 'react'
import { business } from '../../shared/data/business'
import { useReplay } from '../../shared/ui/useReplay'

type Offset = { x: number; y: number }

const tilts = [-3, 9, -11, 14, -8, 6]

/** Lights up one word at a time. */
function LitQuote({ text, lit }: { text: string; lit: boolean }) {
  return text.split(' ').map((word, index) => (
    <motion.span
      key={index}
      initial={false}
      animate={{ opacity: lit ? 1 : 0.2 }}
      transition={{ duration: 0.3, delay: lit ? 0.7 + index * 0.045 : 0 }}
    >
      {word}{' '}
    </motion.span>
  ))
}

type ReviewCardProps = {
  review: (typeof business.reviews)[number]
  index: number
  /** How far the card is from the pile, or null when the cards are in one column. */
  pile: Offset | null
  dealt: boolean
}

function ReviewCard({ review: { quote, name, job }, index, pile, dealt }: ReviewCardProps) {
  const slot = useRef<HTMLLIElement>(null)
  const inPlace = useReplay(slot, 0.35)
  const placed = pile ? dealt : inPlace
  const main = index === 0
  const away = pile
    ? { ...pile, rotate: tilts[index], opacity: 1 }
    : { x: index % 2 ? 70 : -70, y: 40, rotate: index % 2 ? 9 : -9, opacity: 0 }

  return (
    <li ref={slot} className={main ? 'lg:col-span-2 lg:row-span-2' : ''} style={{ zIndex: index }}>
      <motion.figure
        initial={false}
        animate={placed ? { x: 0, y: 0, rotate: 0, opacity: 1 } : away}
        transition={
          placed
            ? { type: 'spring', stiffness: 95, damping: 15, delay: pile ? (business.reviews.length - 1 - index) * 0.11 : 0 }
            : { duration: 0 }
        }
        whileHover={{ y: -8, rotate: index % 2 ? 1.2 : -1.2, transition: { type: 'spring', stiffness: 300, damping: 18 } }}
        className={`flex h-full flex-col justify-between gap-10 rounded-3xl p-7 shadow-[0_10px_30px_rgb(42_18_45/0.12)] sm:p-10 ${
          main ? 'bg-brand text-white' : 'bg-white'
        }`}
      >
        <blockquote className={main ? 'type-headline text-title lg:text-4xl lg:leading-tight' : 'text-lg'}>
          {main ? <LitQuote text={quote} lit={placed} /> : quote}
        </blockquote>
        <figcaption>
          <span className="block font-semibold">{name}</span>
          <span className="block opacity-80">{job}</span>
        </figcaption>
      </motion.figure>
    </li>
  )
}

/** The reviews start as a pile and are dealt out into the grid. In one column they swing in one by one. */
export function Reviews() {
  const list = useRef<HTMLUListElement>(null)
  const dealt = useReplay(list, 0.4)
  const [piles, setPiles] = useState<Offset[] | null>(null)

  useLayoutEffect(() => {
    const grid = list.current!
    const measure = () => {
      const slots = [...grid.children] as HTMLElement[]
      const oneColumn = slots[0].offsetWidth === grid.clientWidth
      setPiles(
        oneColumn
          ? null
          : slots.map((slot) => ({
              x: grid.clientWidth / 2 - slot.offsetLeft - slot.offsetWidth / 2,
              y: grid.clientHeight / 2 - slot.offsetTop - slot.offsetHeight / 2,
            })),
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(grid)
    return () => observer.disconnect()
  }, [])

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="overflow-x-clip bg-panel py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2 id="reviews-title" className="type-headline text-display">
          What customers say
        </h2>
        <ul ref={list} className="relative mt-12 grid gap-5 lg:grid-cols-3">
          {business.reviews.map((review, index) => (
            <ReviewCard key={review.name} review={review} index={index} pile={piles?.[index] ?? null} dealt={dealt} />
          ))}
        </ul>
      </div>
    </section>
  )
}
