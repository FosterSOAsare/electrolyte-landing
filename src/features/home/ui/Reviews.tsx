import { business } from '../../shared/data/business'

export function Reviews() {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="bg-panel py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2 id="reviews-title" className="type-headline text-display">
          What customers say
        </h2>
        <ul className="mt-12 grid gap-5 lg:grid-cols-3">
          {business.reviews.map(({ quote, name, job }, index) => (
            <li key={index} className={index === 0 ? 'lg:col-span-2 lg:row-span-2' : ''}>
              <figure
                className={`flex h-full flex-col justify-between gap-10 rounded-3xl p-7 sm:p-10 ${
                  index === 0 ? 'bg-brand text-white' : 'bg-white'
                }`}
              >
                <blockquote className={index === 0 ? 'type-headline text-title lg:text-4xl lg:leading-tight' : 'text-lg'}>
                  {quote}
                </blockquote>
                <figcaption>
                  <span className="block font-semibold">{name}</span>
                  <span className="block opacity-80">{job}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
