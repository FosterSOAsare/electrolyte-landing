import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef, useState, type FormEvent } from 'react'
import { sendQuoteRequest } from '../../quote/api/sendQuoteRequest'
import type { Job } from '../../quote/data/jobs'
import { QuoteForm } from '../../quote/ui/QuoteForm'
import { business } from '../../shared/data/business'
import { photos } from '../../shared/data/photos'

const details = [
  { label: 'Areas covered', value: business.areas },
  { label: 'Hours', value: business.hours },
]

type HomeQuoteProps = {
  job: Job
  onJobChange: (job: Job) => void
}

// The lantern gets brighter with each of these the visitor fills in.
const lanternFields = ['name', 'phone', 'details']

/** The card tilts up into view, and its lantern brightens as the form is filled in. */
export function HomeQuote({ job, onJobChange }: HomeQuoteProps) {
  const card = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const [filled, setFilled] = useState(0)
  const { scrollYProgress } = useScroll({ target: card, offset: ['start 100%', 'start 35%'] })
  const rotateX = useTransform(scrollYProgress, [0, 1], [38, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [0.82, 1])

  function countFilled(event: FormEvent<HTMLElement>) {
    const form = (event.target as HTMLInputElement).form
    if (!form) return
    const answers = new FormData(form)
    setFilled(lanternFields.filter((name) => String(answers.get(name) ?? '').trim()).length)
  }

  return (
    <section id="quote" aria-labelledby="quote-title" className="overflow-x-clip bg-panel py-20 lg:py-32">
      <div ref={card} className="mx-auto max-w-7xl px-5 perspective-[1300px] sm:px-8">
        <motion.div
          style={still ? undefined : { rotateX, scale }}
          onInput={countFilled}
          className="grid origin-top overflow-hidden rounded-3xl bg-white lg:grid-cols-12"
        >
          <div className="relative isolate flex flex-col justify-between gap-16 bg-ink p-7 text-white sm:p-12 lg:col-span-5 [&_:focus-visible]:outline-white">
            <img
              src={photos.outdoorLight.src}
              alt=""
              loading="lazy"
              style={{ filter: `brightness(${0.6 + filled * 0.35}) saturate(${0.8 + filled * 0.2})` }}
              className="absolute inset-0 -z-20 size-full object-cover transition-[filter] duration-700 motion-reduce:transition-none"
            />
            <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/75 to-ink/70" />
            <h2 id="quote-title" className="type-headline text-display text-balance">
              Tell us about the job
            </h2>
            <div>
              <p>Rather talk it through?</p>
              <a
                href={business.phoneHref}
                className="type-headline inline-block py-2 text-title tabular-nums underline decoration-accent decoration-2 underline-offset-8"
              >
                {business.phone}
              </a>
              <dl className="mt-8 grid gap-5 sm:grid-cols-2">
                {details.map(({ label, value }) => (
                  <div key={label}>
                    <dt className="font-semibold">{label}</dt>
                    <dd className="text-line">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className="p-7 sm:p-12 lg:col-span-7 lg:p-14">
            <QuoteForm job={job} onJobChange={onJobChange} onSend={sendQuoteRequest} />
          </div>
        </motion.div>
      </div>
    </section>
  )
}
