import { motion, useReducedMotion } from 'motion/react'
import { useRef, useState, type ComponentType } from 'react'
import { useReplay } from '../../shared/ui/useReplay'
import { BuzzArt, FlickerArt, OverloadArt, ScorchArt, type ArtProps } from './WarningSignArt'

const signs: { title: string; text: string; advice: string; Art: ComponentType<ArtProps>; colours: string }[] = [
  {
    title: 'Lights that flicker',
    text: 'If a new bulb flickers too, the fitting or the wiring could be loose.',
    advice: 'Leave it switched off until it has been checked.',
    Art: FlickerArt,
    colours: 'bg-ink text-white',
  },
  {
    title: 'Marks around a socket',
    text: 'Brown or black marks mean it has been too hot.',
    advice: 'Stop using it.',
    Art: ScorchArt,
    colours: 'bg-accent text-ink',
  },
  {
    title: 'Too many extension leads',
    text: 'Leads plugged into leads can overheat.',
    advice: 'Extra sockets fix that.',
    Art: OverloadArt,
    colours: 'bg-brand text-white',
  },
  {
    title: 'Buzzing or crackling',
    text: 'Switches and sockets should be silent. A noise can mean a loose wire.',
    advice: 'Stop using it until it has been checked.',
    Art: BuzzArt,
    colours: 'bg-glow text-ink',
  },
]

const ease = 'duration-600 ease-[cubic-bezier(0.3,0,0.1,1)] motion-reduce:transition-none'

/** Four panels share the space. The open one grows and shows its fault happening. */
export function WarningSigns() {
  const [open, setOpen] = useState(0)
  const panels = useRef<HTMLUListElement>(null)
  const raised = useReplay(panels, 0.25)
  const still = useReducedMotion()

  return (
    <section id="warning-signs" aria-labelledby="warning-signs-title" className="bg-panel py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2 id="warning-signs-title" className="type-headline max-w-[18ch] text-display text-balance">
          Four signs your wiring needs a look
        </h2>
        <ul ref={panels} className="mt-10 flex h-[46rem] flex-col gap-3 lg:mt-14 lg:h-[36rem] lg:flex-row lg:gap-4">
          {signs.map(({ title, text, advice, Art, colours }, index) => {
            const active = index === open
            return (
              <li key={title} className={`min-h-0 min-w-0 basis-0 transition-[flex-grow] ${ease} ${active ? 'grow-[4.4] lg:grow-[3]' : 'grow'}`}>
                <motion.div
                  initial={false}
                  animate={raised ? { y: 0, opacity: 1 } : { y: 180, opacity: 0 }}
                  transition={raised ? { type: 'spring', stiffness: 110, damping: 16, delay: index * 0.1 } : { duration: 0 }}
                  onPointerEnter={(event) => event.pointerType === 'mouse' && setOpen(index)}
                  className={`relative flex h-full flex-col justify-end overflow-hidden rounded-3xl p-5 lg:p-7 ${colours}`}
                >
                  <svg
                    viewBox="0 0 200 150"
                    aria-hidden="true"
                    className={`absolute w-72 -translate-x-1/2 -translate-y-1/2 overflow-visible transition-[left,top,scale] ${ease} ${
                      active
                        ? 'top-[31%] left-[62%] scale-100 lg:top-[36%] lg:left-[62%] lg:scale-140'
                        : 'top-1/2 left-[84%] scale-35 lg:top-[36%] lg:left-1/2 lg:scale-70'
                    }`}
                  >
                    <Art live={active && raised && !still} />
                  </svg>
                  <h3 className={`relative origin-bottom-left transition-[scale] ${ease} ${active ? 'lg:scale-150' : ''}`}>
                    <button
                      type="button"
                      aria-expanded={active}
                      aria-controls={`warning-sign-${index}`}
                      onClick={() => setOpen(index)}
                      onFocus={() => setOpen(index)}
                      className="type-headline block w-[13rem] cursor-pointer text-left text-xl leading-tight after:absolute after:-inset-[60rem] lg:w-[8.5rem] xl:text-2xl xl:leading-tight"
                    >
                      {title}
                    </button>
                  </h3>
                  <div
                    id={`warning-sign-${index}`}
                    className={`relative grid transition-[grid-template-rows,opacity,visibility] ${ease} ${
                      active ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="w-[min(25rem,calc(100vw-5rem))] pt-3 text-lg lg:pt-5">
                        {text} <strong className="font-bold">{advice}</strong>
                      </p>
                    </div>
                  </div>
                </motion.div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
