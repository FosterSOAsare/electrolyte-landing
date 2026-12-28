import type { ReactNode } from 'react'

const tones = {
  white: 'bg-white',
  panel: 'bg-panel',
  brand: 'bg-brand text-white [&_:focus-visible]:outline-white',
}

type GuideSectionProps = {
  id: string
  title: string
  intro: string
  tone?: keyof typeof tones
  children: ReactNode
}

export function GuideSection({ id, title, intro, tone = 'white', children }: GuideSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`overflow-x-clip py-20 lg:py-28 ${tones[tone]}`}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 grid gap-4 lg:mb-14 lg:grid-cols-2 lg:items-end lg:gap-16">
          <h2 id={`${id}-title`} className="type-headline text-display">
            {title}
          </h2>
          <p className="max-w-[50ch] text-lg">{intro}</p>
        </div>
        {children}
      </div>
    </section>
  )
}
