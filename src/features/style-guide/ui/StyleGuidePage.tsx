import { photos } from '../../shared/data/photos'
import { ButtonSection } from './ButtonSection'
import { ColorSection } from './ColorSection'
import { FormSection } from './FormSection'
import { IconSection } from './IconSection'
import { NoticeSection } from './NoticeSection'
import { PhotoSection } from './PhotoSection'
import { ServiceSection } from './ServiceSection'
import { TypographySection } from './TypographySection'

const links = [
  { href: '#color', label: 'Color' },
  { href: '#typography', label: 'Type' },
  { href: '#photos', label: 'Photos' },
  { href: '#buttons', label: 'Buttons' },
  { href: '#services', label: 'Services' },
  { href: '#forms', label: 'Quote form' },
  { href: '#icons', label: 'Icons' },
  { href: '#notices', label: 'Notices' },
]

export function StyleGuidePage() {
  return (
    <>
      <title>Style guide | Electrolyte</title>

      <header className="bg-linear-to-b from-brand from-75% to-white to-75% pt-12 text-white sm:pt-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h1>
            <span className="type-headline -ml-[0.04em] block text-[clamp(2.5rem,11.6vw,10rem)] leading-none">
              Electrolyte
            </span>
            <span className="mt-4 block text-title font-medium">Style guide</span>
          </h1>
          <img
            src={photos.socket.src}
            alt={photos.socket.alt}
            className="mt-10 aspect-[4/3] w-full rounded-3xl object-cover object-right sm:aspect-[2/1] lg:mt-14 lg:ml-auto lg:w-5/6"
          />
        </div>
      </header>

      <nav aria-label="Style guide sections" className="sticky top-0 z-10 overflow-x-auto bg-white">
        <ul className="mx-auto flex max-w-7xl gap-7 px-5 whitespace-nowrap sm:px-8">
          {links.map(({ href, label }) => (
            <li key={href}>
              <a
                href={href}
                className="flex min-h-14 items-center font-medium underline-offset-4 -outline-offset-3 hover:underline"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <main>
        <ColorSection />
        <TypographySection />
        <PhotoSection />
        <ButtonSection />
        <ServiceSection />
        <FormSection />
        <IconSection />
        <NoticeSection />
      </main>
    </>
  )
}
