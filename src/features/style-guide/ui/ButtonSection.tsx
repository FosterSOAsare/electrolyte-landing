import { FileText, Phone } from 'lucide-react'
import { Button } from '../../shared/ui/Button'
import { GuideSection } from './GuideSection'

export function ButtonSection() {
  return (
    <GuideSection
      id="buttons"
      title="Buttons"
      tone="panel"
      intro="One coral button per view. The label says exactly what happens next."
    >
      <div className="grid overflow-hidden rounded-3xl lg:grid-cols-2">
        <div className="bg-brand p-8 text-white sm:p-14 [&_:focus-visible]:outline-white">
          <p className="type-headline text-title">On plum</p>
          <p className="mt-3">Coral leads. White supports it.</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button icon={Phone}>Call now</Button>
            <Button variant="light" icon={FileText}>
              Get a quote
            </Button>
          </div>
        </div>
        <div className="bg-white p-8 sm:p-14">
          <p className="type-headline text-title">On white</p>
          <p className="mt-3">Coral leads. Ink supports it, and links stay quiet.</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button icon={Phone}>Call now</Button>
            <Button variant="secondary" icon={FileText}>
              Get a quote
            </Button>
            <Button variant="quiet">See all services</Button>
            <Button disabled>Sending request</Button>
          </div>
        </div>
      </div>
    </GuideSection>
  )
}
