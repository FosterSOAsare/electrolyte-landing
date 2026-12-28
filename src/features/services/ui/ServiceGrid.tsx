import type { Job } from '../../quote/data/jobs'
import { services } from '../data/services'
import { ServiceTile } from './ServiceTile'

type ServiceGridProps = {
  quoteHref: string
  onChoose?: (job: Job) => void
}

const spans = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-4', 'lg:col-span-4', 'sm:col-span-2 lg:col-span-4']

// Cards in the same row arrive from left to right.
const columns = [0, 1, 0, 1, 2]

export function ServiceGrid({ quoteHref, onChoose }: ServiceGridProps) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5">
      {services.map((service, index) => (
        <ServiceTile
          key={service.title}
          service={service}
          href={quoteHref}
          span={spans[index]}
          delay={columns[index] * 0.1}
          onChoose={() => onChoose?.(service.job)}
        />
      ))}
    </ul>
  )
}
