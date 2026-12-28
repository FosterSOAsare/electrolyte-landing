import { Plus } from 'lucide-react'
import { photos } from '../../shared/data/photos'

const questions = [
  { question: 'What affects the price?', answer: 'Mostly the size of the job, how easy the wiring is to reach, the age of what is already there, and the fittings you choose. Photos help us give you a closer price sooner.' },
  { question: 'Will my power be off while you work?', answer: "Some of it, yes. Often it's only the circuit we're working on. For a new fuse board, the whole home is off while we swap it. We'll tell you before we start." },
  { question: 'Can you fit lights I bought myself?', answer: 'Usually. Send us a link or a photo first, so we can check they suit the room and your wiring.' },
  { question: 'How do I know if I need a new fuse board?', answer: "Old boards with fuse wire, and boards that keep tripping, are worth checking. Sometimes it's a fault on one circuit and the board is fine, so we test first." },
  { question: 'Can I stay at home during a rewire?', answer: "It's possible if we work a few rooms at a time, but it's dusty and noisy. An empty home is quicker. We'll plan it with you." },
  { question: 'What should I do before you arrive?', answer: 'Clear the area around the socket, switch or fuse board, and note anything odd you have seen, heard or smelled.' },
]

export function Questions() {
  return (
    <section id="questions" aria-labelledby="questions-title" className="py-20 lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
        <img
          src={photos.lightSwitch.src}
          alt={photos.lightSwitch.alt}
          loading="lazy"
          className="aspect-[4/3] w-full rounded-3xl object-cover lg:col-span-5 lg:aspect-[4/5]"
        />
        <div className="lg:col-span-7">
          <h2 id="questions-title" className="type-headline text-display text-balance">
            Questions people ask us
          </h2>
          <div className="mt-8 divide-y divide-line">
            {questions.map(({ question, answer }) => (
              <details key={question} name="questions" className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-heading font-semibold [&::-webkit-details-marker]:hidden">
                  {question}
                  <Plus aria-hidden="true" className="size-6 shrink-0 text-brand transition-transform group-open:rotate-45" />
                </summary>
                <p className="max-w-[60ch] pb-6 text-lg text-muted">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
