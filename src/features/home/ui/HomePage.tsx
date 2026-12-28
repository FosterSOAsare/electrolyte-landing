import { useState } from 'react'
import { HouseMap } from '../../house-map/ui/HouseMap'
import { FaultFinder } from '../../fault-finder/ui/FaultFinder'
import { LoadingScreen } from '../../loading/ui/LoadingScreen'
import type { Job } from '../../quote/data/jobs'
import { photos } from '../../shared/data/photos'
import { BusinessWork } from './BusinessWork'
import { Credentials } from './Credentials'
import { HomeFooter } from './HomeFooter'
import { HomeHero } from './HomeHero'
import { HomeQuote } from './HomeQuote'
import { HowItWorks } from './HowItWorks'
import { MobileCallBar } from './MobileCallBar'
import { Questions } from './Questions'
import { Reviews } from './Reviews'
import { ServicesSection } from './ServicesSection'
import { SiteHeader } from './SiteHeader'
import { WarningSigns } from './WarningSigns'

function loadPicture(src: string) {
  const picture = new Image()
  picture.src = src
  return picture.decode()
}

/** What the top of the page needs: the fonts, the photo and the 3D lamp. */
const loadHero = () => [
  document.fonts.load('750 1em "Archivo Variable"'),
  loadPicture(photos.kitchenLighting.src),
  loadPicture('/signs/bulb-fault.webp'),
  import('./LampAssembly'),
]

export function HomePage() {
  const [job, setJob] = useState<Job>('Fault or power cut')

  return (
    <>
      <title>Electrolyte | Electrician for homes and small businesses</title>
      <LoadingScreen load={loadHero} />
      <SiteHeader />
      <HomeHero />
      <main>
        <Credentials />
        <ServicesSection onChoose={setJob} />

        <section id="rooms" aria-labelledby="rooms-title" className="overflow-hidden bg-ink py-20 text-white lg:py-28 [&_:focus-visible]:outline-white">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <h2 id="rooms-title" className="type-headline text-display">
              Light up the house
            </h2>
            <p className="mt-4 max-w-[46ch] text-lg">
              Switch each room on or off, and see what we can do there.
            </p>
            <div className="mt-8">
              <HouseMap />
            </div>
          </div>
        </section>

        <BusinessWork />
        <WarningSigns />

        <section
          id="fault-finder"
          aria-labelledby="fault-finder-title"
          className="bg-brand py-20 text-white lg:py-32"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-5 lg:grid-cols-2 lg:items-end">
              <h2 id="fault-finder-title" className="type-headline text-display">
                Something not working?
              </h2>
              <p className="max-w-[46ch] text-lg lg:pl-14">
                Press the switch that matches your problem. We'll tell you what's safe to try and
                when to call.
              </p>
            </div>
            <div className="mt-10 lg:mt-14">
              <FaultFinder />
            </div>
          </div>
        </section>

        <HowItWorks />
        <Reviews />
        <Questions />
        <HomeQuote job={job} onJobChange={setJob} />
        <MobileCallBar />
      </main>
      <HomeFooter />
    </>
  )
}
