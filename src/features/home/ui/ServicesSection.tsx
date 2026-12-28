import type { Job } from '../../quote/data/jobs'
import { ServiceGrid } from '../../services/ui/ServiceGrid'

export function ServicesSection({ onChoose }: { onChoose: (job: Job) => void }) {
  return (
    <section id="services" aria-labelledby="services-title" className="overflow-x-clip bg-white py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2 id="services-title" className="type-headline text-display">
          What do you need done?
        </h2>
        <div className="mt-10 lg:mt-14">
          <ServiceGrid quoteHref="#quote" onChoose={onChoose} />
        </div>
      </div>
    </section>
  )
}
