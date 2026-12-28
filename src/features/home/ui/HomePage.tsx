import { useState } from 'react'
import { HouseMap } from '../../house-map/ui/HouseMap'
import { FaultFinder } from '../../fault-finder/ui/FaultFinder'
import type { Job } from '../../quote/data/jobs'
import { ServiceGrid } from '../../services/ui/ServiceGrid'
import { BusinessWork } from './BusinessWork'
import { Credentials } from './Credentials'
import { HomeFooter } from './HomeFooter'
import { HomeHero } from './HomeHero'
import { HomeQuote } from './HomeQuote'
import { HowItWorks } from './HowItWorks'
import { MobileCallBar } from './MobileCallBar'
import { Questions } from './Questions'
import { Reviews } from './Reviews'
import { SiteHeader } from './SiteHeader'
import { WarningSigns } from './WarningSigns'

export function HomePage() {
  const [job, setJob] = useState<Job>('Fault or power cut')

  return (
    <>
      <title>Electrolyte | Electrician for homes and small businesses</title>
      <SiteHeader />
      <HomeHero />
      <main>
        <Credentials />
        <section id="services" aria-labelledby="services-title" className="overflow-x-clip py-20 lg:py-32">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <h2 id="services-title" className="type-headline text-display">
              What do you need done?
            </h2>
            <div className="mt-10 lg:mt-14">
              <ServiceGrid quoteHref="#quote" onChoose={setJob} />
            </div>
          </div>
        </section>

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
