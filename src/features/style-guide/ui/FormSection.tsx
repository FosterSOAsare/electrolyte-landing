import { useState } from 'react'
import type { Job } from '../../quote/data/jobs'
import { QuoteForm } from '../../quote/ui/QuoteForm'
import { GuideSection } from './GuideSection'

export function FormSection() {
  const [job, setJob] = useState<Job>('Fault or power cut')

  return (
    <GuideSection
      id="forms"
      title="Quote form"
      tone="brand"
      intro="Send it empty to see the errors, or fill it in to see the confirmation. This is a demo, so nothing is sent."
    >
      <div className="rounded-3xl bg-white p-6 text-ink sm:p-14 lg:ml-auto lg:w-3/4 lg:p-20 [&_:focus-visible]:outline-brand">
        <QuoteForm job={job} onJobChange={setJob} onSend={async () => {}} />
      </div>
    </GuideSection>
  )
}
