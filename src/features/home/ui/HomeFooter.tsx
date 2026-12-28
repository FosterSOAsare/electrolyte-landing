import { business } from '../../shared/data/business'
import { photos } from '../../shared/data/photos'

// Every CC BY photo on the homepage has to be credited.
const credited = [photos.kitchenLighting, photos.livingSpace, photos.evCharger, photos.outdoorLight, photos.lightSwitch]

export function HomeFooter() {
  return (
    <footer className="bg-ink py-16 text-white [&_:focus-visible]:outline-white">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="type-headline text-title">{business.name}</p>
        <a href={business.phoneHref} className="mt-2 inline-block py-2 text-lg tabular-nums underline underline-offset-4">
          {business.phone}
        </a>
        <p className="mt-10 text-sm text-line">Portfolio project. The business and its reviews are fictional.</p>
        <p className="mt-3 text-sm text-line">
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
    </footer>
  )
}
