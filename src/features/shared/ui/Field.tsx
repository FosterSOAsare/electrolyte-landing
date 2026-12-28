import { CircleAlert } from 'lucide-react'
import { useId, type ComponentProps, type ReactNode } from 'react'

type FieldProps = {
  label: string
  hint?: string
  error?: string
}

type ControlProps = {
  id: string
  className: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

function Field({
  label,
  hint,
  error,
  children,
}: FieldProps & { children: (control: ControlProps) => ReactNode }) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ')

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {children({
        id,
        className: `min-h-12 w-full rounded-xl border bg-white px-3.5 py-2.5 ${
          error ? 'border-danger' : 'border-muted'
        }`,
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy || undefined,
      })}
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 text-sm font-medium text-danger">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}

type Native<T extends 'input' | 'select' | 'textarea'> = FieldProps &
  Omit<ComponentProps<T>, 'id' | 'className'>

export function TextField({ label, hint, error, ...props }: Native<'input'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => <input {...props} {...control} />}
    </Field>
  )
}

export function SelectField({ label, hint, error, ...props }: Native<'select'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => <select {...props} {...control} />}
    </Field>
  )
}

export function TextAreaField({ label, hint, error, ...props }: Native<'textarea'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => <textarea rows={4} {...props} {...control} />}
    </Field>
  )
}
