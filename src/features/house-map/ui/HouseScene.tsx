import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useState, type PointerEvent } from 'react'
import { roomShapes } from '../data/roomShapes'
import { rooms, type RoomId } from '../data/rooms'

type HouseSceneProps = {
  lit: ReadonlySet<RoomId>
  onSelect: (room: RoomId) => void
}

const size = { width: 1400, height: 924 }
const lean = { stiffness: 90, damping: 18 }

/**
 * A rendered model house. The bottom image shows it by moonlight. Every room has its own image on top with only
 * that room's lamps on, and "lighten" keeps the brighter of the two, so any mix of rooms looks right.
 * The images come from design/house/house.py.
 */
export function HouseScene({ lit, onSelect }: HouseSceneProps) {
  const still = useReducedMotion()
  const [hovered, setHovered] = useState<RoomId | null>(null)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-7, 7]), lean)
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [4, -4]), lean)

  function follow(event: PointerEvent<HTMLDivElement>) {
    if (still || event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    px.set((event.clientX - box.x) / box.width - 0.5)
    py.set((event.clientY - box.y) / box.height - 0.5)
  }

  function rest() {
    px.set(0)
    py.set(0)
    setHovered(null)
  }

  return (
    <div className="relative perspective-[1600px]" onPointerMove={follow} onPointerLeave={rest}>
      {/* The more rooms are lit, the warmer the air around the house. */}
      <div
        aria-hidden="true"
        style={{ opacity: lit.size / rooms.length }}
        className="absolute inset-[4%] rounded-full bg-[radial-gradient(closest-side,rgb(255_122_102/0.42),transparent)] transition-opacity duration-1000"
      />
      <motion.div style={{ rotateX, rotateY }} className="relative isolate">
        <img src="/house/dark.webp" alt="" {...size} loading="lazy" className="block h-auto w-full" />
        {rooms.map(({ id }) => {
          const on = lit.has(id)
          return (
            <motion.img
              key={id}
              src={`/house/${id}.webp`}
              alt=""
              {...size}
              loading="lazy"
              initial={false}
              animate={{ opacity: on ? (still ? 1 : [0, 0.75, 0.3, 1]) : hovered === id ? 0.3 : 0 }}
              transition={{ duration: on && !still ? 0.5 : 0.3 }}
              className="pointer-events-none absolute inset-0 size-full mix-blend-lighten"
            />
          )
        })}
        {/* The buttons beside the house do the same job for keyboards and screen readers. */}
        <svg viewBox="0 0 1000 660" aria-hidden="true" className="absolute inset-0 size-full">
          {rooms.map(({ id }) => (
            <polygon
              key={id}
              data-room={id}
              points={roomShapes[id]}
              className="cursor-pointer fill-white/0"
              onClick={() => onSelect(id)}
              onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(id)}
              onPointerLeave={() => setHovered(null)}
            />
          ))}
        </svg>
      </motion.div>
    </div>
  )
}
