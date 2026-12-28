import { useReducedMotion } from 'motion/react'
import { useCallback, useRef } from 'react'
import type { Job } from '../../quote/data/jobs'
import { services } from '../data/services'
import { ServiceTile } from './ServiceTile'

type ServiceGridProps = {
  quoteHref: string
  onChoose?: (job: Job) => void
  /** Says when every tile is switched on, and when one goes dark again. */
  onAllLit?: (allLit: boolean) => void
}

const LIGHT_GAP_MS = 230

/** Tiles tumble in dark and snap together, then switch on one after another. */
export function ServiceGrid({ quoteHref, onChoose, onAllLit }: ServiceGridProps) {
  const still = useReducedMotion() ?? false
  const nextLight = useRef(0)
  const lit = useRef(new Set<number>())

  // Tiles in one row land together, so their lights are spaced out.
  const land = useCallback((light: () => void) => {
    const now = performance.now()
    const at = Math.max(now, nextLight.current)
    nextLight.current = at + LIGHT_GAP_MS
    setTimeout(light, at - now)
  }, [])

  function countLit(index: number, live: boolean) {
    if (live) lit.current.add(index)
    else lit.current.delete(index)
    onAllLit?.(lit.current.size === services.length)
  }

  return (
    <ul className="group/grid grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5">
      {services.map((service, index) => (
        <ServiceTile
          key={service.title}
          service={service}
          index={index}
          href={quoteHref}
          still={still}
          onChoose={() => onChoose?.(service.job)}
          onLand={land}
          onLiveChange={(live) => countLit(index, live)}
        />
      ))}
    </ul>
  )
}
