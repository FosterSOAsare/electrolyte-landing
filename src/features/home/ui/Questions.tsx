import { Plus } from 'lucide-react'
import { motion } from 'motion/react'
import { useRef } from 'react'
import { photos } from '../../shared/data/photos'
import { useReplay } from '../../shared/ui/useReplay'

const questions = [
  { question: 'What affects the price?', answer: 'Mostly the size of the job, how easy the wiring is to reach, the age of what is already there, and the fittings you choose. Photos help us give you a closer price sooner.' },
  { question: 'Will my power be off while you work?', answer: "Some of it, yes. Often it's only the circuit we're working on. For a new fuse board, the whole home is off while we swap it. We'll tell you before we start." },
  { question: 'Can you fit lights I bought myself?', answer: 'Usually. Send us a link or a photo first, so we can check they suit the room and your wiring.' },
  { question: 'How do I know if I need a new fuse board?', answer: "Old boards with fuse wire, and boards that keep tripping, are worth checking. Sometimes it's a fault on one circuit and the board is fine, so we test first." },
  { question: 'Can I stay at home during a rewire?', answer: "It's possible if we work a few rooms at a time, but it's dusty and noisy. An empty home is quicker. We'll plan it with you." },
  { question: 'What should I do before you arrive?', answer: 'Clear the area around the socket, switch or fuse board, and note anything odd you have seen, heard or smelled.' },
]

/** The light comes on in the photo, then the questions slide in. Answers open smoothly where the browser allows it. */
export function Questions() {
  const area = useRef<HTMLDivElement>(null)
  const shown = useReplay(area, 0.3)

  return (
    <section id="questions" aria-labelledby="questions-title" className="overflow-x-clip py-20 lg:py-32">
      <div ref={area} className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-ink lg:col-span-5 lg:aspect-[4/5] lg:self-start">
          <motion.img
            src={photos.lightSwitch.src}
            alt={photos.lightSwitch.alt}
            initial={false}
            animate={
              shown
                ? { scale: [1.12, 1.16, 1], filter: ['brightness(0.25)', 'brightness(0.25)', 'brightness(1)'] }
                : { scale: 1.12, filter: 'brightness(0.25)' }
            }
            transition={shown ? { duration: 0.9, delay: 0.3, times: [0, 0.4, 1] } : { duration: 0 }}
            className="absolute inset-0 size-full object-cover"
          />
        </div>
        <div className="lg:col-span-7">
          <h2 id="questions-title" className="type-headline text-display text-balance">
            Questions people ask us
          </h2>
          <div className="mt-8 divide-y divide-line [interpolate-size:allow-keywords]">
            {questions.map(({ question, answer }, index) => (
              <motion.details
                key={question}
                name="questions"
                initial={false}
                animate={shown ? { x: 0, opacity: 1 } : { x: 90, opacity: 0 }}
                transition={shown ? { type: 'spring', stiffness: 130, damping: 18, delay: 0.55 + index * 0.08 } : { duration: 0 }}
                className="group details-content:h-0 details-content:overflow-clip details-content:transition-[height,content-visibility] details-content:duration-400 details-content:transition-discrete open:details-content:h-auto motion-reduce:details-content:transition-none"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-heading font-semibold transition-colors hover:text-brand [&::-webkit-details-marker]:hidden">
                  {question}
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-panel text-brand transition-[rotate,background-color,color] duration-400 group-open:rotate-135 group-open:bg-accent group-open:text-ink motion-reduce:transition-none">
                    <Plus aria-hidden="true" className="size-5" />
                  </span>
                </summary>
                <p className="max-w-[60ch] pb-6 text-lg text-muted">{answer}</p>
              </motion.details>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
