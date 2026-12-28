import { ServiceGrid } from '../../services/ui/ServiceGrid'
import { GuideSection } from './GuideSection'

export function ServiceSection() {
  return (
    <GuideSection id="services" title="Services" intro="Each photo links to the quote form with that job already chosen.">
      <ServiceGrid quoteHref="#forms" />
    </GuideSection>
  )
}
