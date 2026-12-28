import { business } from '../../shared/data/business'

export function Credentials() {
  return (
    <section aria-label="Our credentials" className="bg-brand text-white">
      <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-x-8 gap-y-6 px-5 py-9 sm:px-8 lg:grid-cols-4">
        {business.credentials.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-line">{label}</dt>
            <dd className="mt-0.5 text-lg font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
