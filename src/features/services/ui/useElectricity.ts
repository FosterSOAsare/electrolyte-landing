import { useCallback, useEffect, useRef } from 'react'

type Point = [number, number]
type Bolt = { from: HTMLElement | null; to: HTMLElement; born: number }

/** How far the canvas reaches past the grid on every side, so arcs are not cut off. */
export const ARC_MARGIN = 90

const BOLT_MS = 480
const SURGE_MS = 1000
const REDRAW_MS = 45

/** A crooked line between two points. */
function crooked([x1, y1]: Point, [x2, y2]: Point, sway: number): Point[] {
  if (Math.hypot(x2 - x1, y2 - y1) < 16) return [[x2, y2]]
  const middle: Point = [(x1 + x2) / 2 + (Math.random() - 0.5) * sway, (y1 + y2) / 2 + (Math.random() - 0.5) * sway]
  return [...crooked([x1, y1], middle, sway * 0.55), ...crooked(middle, [x2, y2], sway * 0.55)]
}

/** A jittery run along the edge of a box, from one fraction of its outline to another. */
function edge(box: DOMRect, start: number, length: number): Point[] {
  const { width: w, height: h } = box
  const outline = 2 * (w + h)
  const steps = Math.ceil((outline * length) / 14)
  return Array.from({ length: steps + 1 }, (_, step) => {
    let d = ((start + (length * step) / steps) % 1) * outline
    const jitter = () => (Math.random() - 0.5) * 13
    if (d < w) return [box.x + d, box.y + jitter()]
    if ((d -= w) < h) return [box.x + w + jitter(), box.y + d]
    if ((d -= h) < w) return [box.x + w - d, box.y + h + jitter()]
    return [box.x + jitter(), box.y + h - (d - w)]
  })
}

/** Draws lightning between elements and around their edges. It only runs while something is live. */
export function useElectricity() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const bolts = useRef<Bolt[]>([])
  const hot = useRef<HTMLElement | null>(null)
  const frame = useRef(0)

  const run = useCallback(() => {
    if (frame.current) return
    let drawn = 0

    const draw = (now: number) => {
      const surface = canvas.current
      const context = surface?.getContext('2d')
      bolts.current = bolts.current.filter(({ born }) => now - born < SURGE_MS)
      const idle = !bolts.current.length && !hot.current
      if (!surface || !context) {
        frame.current = 0
        return
      }
      if (idle || now - drawn >= REDRAW_MS) {
        drawn = now
        const ratio = Math.min(devicePixelRatio, 1.5)
        const { clientWidth, clientHeight } = surface
        const [width, height] = [Math.round(clientWidth * ratio), Math.round(clientHeight * ratio)]
        if (surface.width !== width || surface.height !== height) Object.assign(surface, { width, height })
        context.setTransform(ratio, 0, 0, ratio, 0, 0)
        context.clearRect(0, 0, clientWidth, clientHeight)
        context.lineJoin = context.lineCap = 'round'

        const origin = surface.getBoundingClientRect()
        const boxOf = (element: HTMLElement) => {
          const box = element.getBoundingClientRect()
          return new DOMRect(box.x - origin.x, box.y - origin.y, box.width, box.height)
        }
        const stroke = (points: Point[], strength: number, weight = 1) => {
          const path = new Path2D()
          points.forEach(([x, y], index) => (index ? path.lineTo(x, y) : path.moveTo(x, y)))
          for (const [colour, size, alpha] of [['#ff7a66', 13, 0.22], ['#f5634d', 5, 0.85], ['#ffffff', 2, 1]] as const) {
            context.strokeStyle = colour
            context.lineWidth = size * weight
            context.globalAlpha = alpha * strength
            context.stroke(path)
          }
        }

        for (const { from, to, born } of bolts.current) {
          const age = Math.max(0, now - born)
          const target = boxOf(to)
          const end: Point = [target.x + target.width / 2, target.y + target.height / 2]
          if (age < BOLT_MS) {
            const source = from && boxOf(from)
            const begin: Point = source ? [source.x + source.width / 2, source.y + source.height / 2] : [end[0] * 0.5, 0]
            const strength = 1 - (age / BOLT_MS) ** 2
            const line: Point[] = [begin, ...crooked(begin, end, 150)]
            stroke(line, strength, 1.3)
            for (const at of [0.35, 0.6, 0.8]) {
              const root = line[Math.floor(line.length * at)]
              const tip: Point = [root[0] + (Math.random() - 0.5) * 240, root[1] + Math.random() * 130]
              stroke([root, ...crooked(root, tip, 60)], strength * 0.7, 0.6)
            }
          }
          stroke(edge(target, 0, 1), 1 - age / SURGE_MS)
        }
        if (hot.current) {
          const box = boxOf(hot.current)
          const turn = (now / 2200) % 1
          stroke(edge(box, turn, 0.24), 1)
          stroke(edge(box, turn + 0.5, 0.24), 1)
        }
      }
      frame.current = idle ? 0 : requestAnimationFrame(draw)
    }
    frame.current = requestAnimationFrame(draw)
  }, [])

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current)
      frame.current = 0
    },
    [],
  )

  const strike = useCallback(
    (from: HTMLElement | null, to: HTMLElement) => {
      bolts.current.push({ from, to, born: performance.now() })
      run()
    },
    [run],
  )
  const heat = useCallback(
    (element: HTMLElement | null) => {
      hot.current = element
      run()
    },
    [run],
  )

  return { canvas, strike, heat }
}
