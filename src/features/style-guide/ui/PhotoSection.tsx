import { photos, type Photo } from '../../shared/data/photos'
import { GuideSection } from './GuideSection'

const gallery: { photo: Photo; span: string; ratio: string }[] = [
  { photo: photos.fuseBoard, span: 'lg:col-span-5 lg:row-span-2', ratio: 'aspect-[4/5] lg:aspect-auto lg:h-full' },
  { photo: photos.kitchenLighting, span: 'lg:col-span-7', ratio: 'aspect-[16/9]' },
  { photo: photos.outdoorLight, span: 'lg:col-span-3', ratio: 'aspect-square lg:aspect-[3/4]' },
  { photo: photos.wiring, span: 'lg:col-span-4', ratio: 'aspect-square lg:h-full lg:aspect-auto' },
  { photo: photos.livingSpace, span: 'lg:col-span-7', ratio: 'aspect-[16/9]' },
  { photo: photos.evCharger, span: 'lg:col-span-5', ratio: 'aspect-[4/3] lg:aspect-auto lg:h-full' },
]

export function PhotoSection() {
  return (
    <GuideSection
      id="photos"
      title="Photos"
      intro="Get close to the work, then show the finished room. Swap these stock photos for real jobs when you have them."
    >
      <ul className="grid gap-6 lg:grid-cols-12">
        {gallery.map(({ photo, span, ratio }) => (
          <li key={photo.src} className={`flex flex-col ${span}`}>
            <div className="min-h-0 flex-1">
              <img src={photo.src} alt={photo.alt} loading="lazy" className={`w-full rounded-2xl object-cover ${ratio}`} />
            </div>
            <p className="mt-2 text-sm text-muted">
              <a href={photo.source} className="underline underline-offset-2 hover:text-brand">
                {photo.creator}
              </a>
              , cropped,{' '}
              <a href={photo.license.url} className="underline underline-offset-2 hover:text-brand">
                {photo.license.name}
              </a>
            </p>
          </li>
        ))}
      </ul>
    </GuideSection>
  )
}
