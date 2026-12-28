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

export function HomeQuote({ job, onJobChange }: HomeQuoteProps) {
  return (
    <section id="quote" aria-labelledby="quote-title" className="bg-panel py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid overflow-hidden rounded-3xl bg-white lg:grid-cols-12">
          <div className="relative isolate flex flex-col justify-between gap-16 bg-ink p-7 text-white sm:p-12 lg:col-span-5 [&_:focus-visible]:outline-white">
            <img src={photos.outdoorLight.src} alt="" loading="lazy" className="absolute inset-0 -z-20 size-full object-cover" />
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
        </div>
      </div>
    </section>
  )
}
