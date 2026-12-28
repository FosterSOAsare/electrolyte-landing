import { useState, type FormEvent } from 'react'
import { Button } from '../../shared/ui/Button'
import { SelectField, TextAreaField, TextField } from '../../shared/ui/Field'
import { Notice } from '../../shared/ui/Notice'
import { jobs, type Job } from '../data/jobs'

type QuoteFormProps = {
  job: Job
  onJobChange: (job: Job) => void
  /** Reject to show the "not sent" message and keep what the visitor typed. */
  onSend: (request: FormData) => Promise<void>
}

type Errors = { name?: string; phone?: string }

export function QuoteForm({ job, onJobChange, onSend }: QuoteFormProps) {
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const request = new FormData(form)
    const next: Errors = {}
    if (!String(request.get('name')).trim()) next.name = 'Enter your name.'
    if (!String(request.get('phone')).trim()) next.phone = 'Enter a number we can call you on.'
    setErrors(next)

    const firstInvalid = next.name ? 'name' : next.phone ? 'phone' : null
    if (firstInvalid) {
      form.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus()
      setStatus('idle')
      return
    }
    setStatus('sending')
    try {
      await onSend(request)
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-6 sm:grid-cols-2">
      <TextField label="Name" name="name" autoComplete="name" error={errors.name} />
      <TextField label="Phone" name="phone" type="tel" autoComplete="tel" error={errors.phone} />
      <div className="sm:col-span-2">
        <SelectField
          label="Type of job"
          name="job"
          value={job}
          onChange={(event) => onJobChange(event.target.value as Job)}
        >
          {jobs.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </SelectField>
      </div>
      <div className="sm:col-span-2">
        <TextAreaField label="What do you need done?" name="details" hint="Tell us which rooms are affected." />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={status === 'sending'} className="w-full sm:w-auto">
          {status === 'sending' ? 'Sending request' : 'Send quote request'}
        </Button>
      </div>
      <div role="status" className="sm:col-span-2 empty:hidden">
        {status === 'sent' && (
          <Notice tone="success" title="Quote request sent">
            We'll call you on the number you gave us.
          </Notice>
        )}
        {status === 'failed' && (
          <Notice tone="error" title="Your request wasn't sent">
            Send it again, or call us instead.
          </Notice>
        )}
      </div>
    </form>
  )
}
