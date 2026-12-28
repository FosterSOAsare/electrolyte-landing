import { useReducedMotion } from 'motion/react'
import { useCallback, useRef } from 'react'
import type { Job } from '../../quote/data/jobs'
import { services } from '../data/services'
import { ServiceTile } from './ServiceTile'
import { ARC_MARGIN, useElectricity } from './useElectricity'

type ServiceGridProps = {
  quoteHref: string
  onChoose?: (job: Job) => void
}

const STRIKE_GAP_MS = 230

/** Tiles tumble in dark and snap together, then lightning jumps between them and switches each one on. */
export function ServiceGrid({ quoteHref, onChoose }: ServiceGridProps) {
  const still = useReducedMotion() ?? false
  const { canvas, strike, heat } = useElectricity()
  const tiles = useRef<HTMLElement[]>([])
  const nextStrike = useRef(0)

  // Tiles in one row land together, so their strikes are spaced out.
  const land = useCallback(
    (index: number, tile: HTMLElement, light: () => void) => {
      tiles.current[index] = tile
      const now = performance.now()
      const at = Math.max(now, nextStrike.current)
      nextStrike.current = at + STRIKE_GAP_MS
      setTimeout(() => {
        if (!tile.isConnected) return
        strike(tiles.current[index - 1] ?? null, tile)
        light()
      }, at - now)
    },
    [strike],
  )

  return (
    <div className="relative">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5">
        {services.map((service, index) => (
          <ServiceTile
            key={service.title}
            service={service}
            index={index}
            href={quoteHref}
            still={still}
            onChoose={() => onChoose?.(service.job)}
            onLand={land}
            onHeat={still ? () => {} : heat}
          />
        ))}
      </ul>
      {!still && (
        <canvas
          ref={canvas}
          aria-hidden="true"
          style={{ inset: -ARC_MARGIN, width: `calc(100% + ${ARC_MARGIN * 2}px)`, height: `calc(100% + ${ARC_MARGIN * 2}px)` }}
          className="pointer-events-none absolute z-20 max-w-none"
        />
      )}
    </div>
  )
}
