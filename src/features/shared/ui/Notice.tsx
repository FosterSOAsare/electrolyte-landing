import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import type { ReactNode } from 'react'

const tones = {
  success: { icon: CircleCheck, classes: 'bg-brand text-white' },
  error: { icon: CircleAlert, classes: 'bg-danger text-white' },
  info: { icon: Info, classes: 'bg-line text-ink' },
}

type NoticeProps = {
  tone: keyof typeof tones
  title: string
  children: ReactNode
}

export function Notice({ tone, title, children }: NoticeProps) {
  const { icon: Icon, classes } = tones[tone]

  return (
    <div className={`flex gap-4 rounded-2xl p-5 ${classes}`}>
      <Icon aria-hidden="true" className="mt-0.5 size-6 shrink-0" />
      <div>
        <p className="text-lg font-semibold">{title}</p>
        <p className="mt-1">{children}</p>
      </div>
    </div>
  )
}
