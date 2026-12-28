import { motion } from 'motion/react'
import { useRef } from 'react'
import { Link } from 'react-router'
import { business } from '../../shared/data/business'
import { photos } from '../../shared/data/photos'
import { useReplay } from '../../shared/ui/useReplay'
import { links } from '../data/links'

// Every CC BY photo on the homepage has to be credited.
const credited = [photos.kitchenLighting, photos.livingSpace, photos.evCharger, photos.outdoorLight, photos.lightSwitch]

/** The name in letters as wide as the page. They switch on in turn, and each one glows under the cursor. */
function LitWordmark() {
  const sign = useRef<HTMLParagraphElement>(null)
  const on = useReplay(sign, 0.5)

  return (
    <div className="@container">
      <p ref={sign} className="type-headline flex justify-between text-[15.2cqw] leading-none select-none">
        <span className="sr-only">{business.name}</span>
        {[...business.name].map((letter, index) => (
          <motion.span
            key={index}
            aria-hidden="true"
            initial={false}
            animate={on ? { y: '0%', opacity: [0.12, 0.9, 0.3, 1] } : { y: '35%', opacity: 0.12 }}
            transition={on ? { duration: 0.6, delay: 0.1 + index * 0.08 } : { duration: 0 }}
            className="transition-[color,text-shadow] duration-700 hover:text-glow hover:duration-75 hover:[text-shadow:0_0_0.35em_var(--color-accent)]"
          >
            {letter}
          </motion.span>
        ))}
      </p>
    </div>
  )
}

export function HomeFooter() {
  return (
    <footer className="overflow-hidden bg-ink pt-20 pb-8 text-white lg:pt-28 [&_:focus-visible]:outline-white">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h2 className="type-headline text-display">Need an electrician?</h2>
            <a
              href={business.phoneHref}
              className="type-headline mt-5 inline-block rounded-full bg-accent px-7 py-4 text-[clamp(1.7rem,5vw,3.25rem)] leading-tight whitespace-nowrap text-ink tabular-nums transition-colors hover:bg-glow sm:px-10"
            >
              {business.phone}
            </a>
          </div>
          <nav aria-label="Footer" className="lg:col-span-2">
            <ul>
              {links.map(({ id, label }) => (
                <li key={id}>
                  <a href={`#${id}`} className="inline-block py-2 text-lg underline-offset-4 hover:underline">
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <Link to="/style-guide" className="inline-block py-2 text-lg underline-offset-4 hover:underline">
                  Style guide
                </Link>
              </li>
            </ul>
          </nav>
          <dl className="grid content-start gap-6 text-lg lg:col-span-3">
            <div>
              <dt className="font-semibold">Hours</dt>
              <dd className="mt-1 text-line">{business.hours}</dd>
            </div>
            <div>
              <dt className="font-semibold">Areas covered</dt>
              <dd className="mt-1 text-line">{business.areas}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-20 lg:mt-28">
          <LitWordmark />
        </div>

        <div className="mt-10 grid gap-2 text-sm text-line">
          <p>Portfolio project. The business and its reviews are fictional.</p>
          <p>
            Photos, cropped:{' '}
            {credited.map(({ src, alt, creator, source, license }, index) => (
              <span key={src}>
                {index > 0 && ', '}
                <a href={source} title={alt} className="underline underline-offset-2">
                  {creator}
                </a>{' '}
                (
                <a href={license.url} className="underline underline-offset-2">
                  {license.name}
                </a>
                )
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  )
}
