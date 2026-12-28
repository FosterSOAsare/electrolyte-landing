import { GuideSection } from './GuideSection'

const styles = [
  { name: 'Display', classes: 'type-headline text-display', sample: 'Power back on tonight' },
  { name: 'Title', classes: 'type-headline text-title', sample: 'Fuse board upgrades' },
  { name: 'Heading', classes: 'text-heading font-semibold', sample: 'What happens on the day' },
  { name: 'Body', classes: 'text-base', sample: 'We test every circuit, show you what we found, and agree the price before any work begins.' },
  { name: 'Small', classes: 'text-sm', sample: 'Most visits take between one and two hours.' },
]

export function TypographySection() {
  return (
    <GuideSection
      id="typography"
      title="Type"
      tone="brand"
      intro="One typeface, Archivo, in two widths. Headlines are wide and heavy. Everything else uses the normal width."
    >
      <p
        aria-hidden="true"
        className="type-headline -ml-[0.05em] text-[clamp(9rem,34vw,30rem)] leading-[0.8] text-accent"
      >
        Aa
      </p>
      <dl className="mt-16 grid gap-10 lg:mt-24">
        {styles.map(({ name, classes, sample }) => (
          <div key={name} className="grid gap-1 lg:grid-cols-[12rem_1fr] lg:items-baseline lg:gap-8">
            <dt className="font-semibold text-line">{name}</dt>
            <dd className={`max-w-[60ch] ${classes}`}>{sample}</dd>
          </div>
        ))}
      </dl>
    </GuideSection>
  )
}
