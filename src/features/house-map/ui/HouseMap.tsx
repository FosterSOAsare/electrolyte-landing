import { Check, Lightbulb, LightbulbOff } from 'lucide-react'
import { useState } from 'react'
import { rooms, type RoomId } from '../data/rooms'
import { HouseIllustration } from './HouseIllustration'

/** Choosing a room switches its light on or off, along with its cable, and lists the work done there. */
export function HouseMap() {
  const [selected, setSelected] = useState<RoomId>('living')
  const [lit, setLit] = useState<ReadonlySet<RoomId>>(new Set<RoomId>(['hall', 'living']))
  const room = rooms.find(({ id }) => id === selected)!

  function toggle(id: RoomId) {
    setSelected(id)
    setLit((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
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
