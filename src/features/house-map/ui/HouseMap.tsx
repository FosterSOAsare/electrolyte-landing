import { Check, Lightbulb, LightbulbOff } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useReplay } from '../../shared/ui/useReplay'
import { rooms, type RoomId } from '../data/rooms'
import { HouseIllustration } from './HouseIllustration'

const sweep: RoomId[] = ['hall', 'living', 'kitchen', 'bathroom', 'bedroom', 'loft', 'outside']
const startLit: RoomId[] = ['hall', 'living']

/** Choosing a room switches its light on or off, along with its cable, and lists the work done there. */
export function HouseMap() {
  const [selected, setSelected] = useState<RoomId>('living')
  const [lit, setLit] = useState<ReadonlySet<RoomId>>(new Set(startLit))
  const map = useRef<HTMLDivElement>(null)
  const touched = useRef(false)
  const still = useReducedMotion()
  const powered = useReplay(map, 0.4)

  // The power comes on room by room, then settles. It never overrides a visitor's own choices.
  useEffect(() => {
    if (still || touched.current) return
    if (!powered) {
      setLit(new Set())
      return
    }
    const show = (rooms: RoomId[]) => () => {
      if (!touched.current) setLit(new Set(rooms))
    }
    const timers = sweep.map((_, index) => setTimeout(show(sweep.slice(0, index + 1)), 300 + index * 220))
    timers.push(setTimeout(show(startLit), 300 + sweep.length * 220 + 900))
    return () => timers.forEach(clearTimeout)
  }, [powered, still])
  const room = rooms.find(({ id }) => id === selected)!

  function toggle(id: RoomId) {
    touched.current = true
    setSelected(id)
    setLit((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })
  }

  return (
    <div ref={map} className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
      <div className="-mx-5 sm:mx-0 lg:col-span-8">
        <HouseIllustration lit={lit} selected={selected} onSelect={toggle} />
      </div>
      <div className="lg:col-span-4">
        <div role="group" aria-label="Room lights" className="flex flex-wrap gap-2">
          {rooms.map(({ id, name }) => {
            const on = lit.has(id)
            const Icon = on ? Lightbulb : LightbulbOff
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(id)}
                className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 px-4 font-medium transition-colors ${
                  on ? 'bg-glow text-ink' : 'bg-brand hover:bg-muted'
                } ${id === selected ? 'border-white' : 'border-transparent'}`}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                {name}
              </button>
            )
          })}
        </div>
        <div aria-live="polite" className="mt-8 lg:min-h-56">
          <h3 className="type-headline text-title">{room.title}</h3>
          <ul className="mt-5 grid gap-3 text-lg">
            {room.work.map((item) => (
              <li key={item} className="flex gap-3">
                <Check aria-hidden="true" className="mt-1 size-5 shrink-0 text-accent" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
