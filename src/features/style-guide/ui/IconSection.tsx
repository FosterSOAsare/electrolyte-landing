import { Cable, Camera, Clock, Lightbulb, MapPin, Phone, PlugZap, ShieldCheck } from 'lucide-react'
import { GuideSection } from './GuideSection'

const icons = [
  { icon: Phone, use: 'Call' },
  { icon: Lightbulb, use: 'Lighting' },
  { icon: PlugZap, use: 'EV chargers' },
  { icon: Cable, use: 'Rewiring' },
  { icon: ShieldCheck, use: 'Safety checks' },
  { icon: Clock, use: 'Hours' },
  { icon: MapPin, use: 'Area covered' },
  { icon: Camera, use: 'Add a photo' },
]

export function IconSection() {
  return (
    <GuideSection
      id="icons"
      title="Icons"
      intro="Lucide icons, drawn large with a thin line. Always pair one with a word."
    >
      <ul className="grid grid-cols-2 gap-x-6 gap-y-14 lg:grid-cols-4 lg:gap-y-20">
        {icons.map(({ icon: Icon, use }) => (
          <li key={use}>
            <Icon aria-hidden="true" strokeWidth={1.25} className="size-20 text-brand lg:size-28" />
            <span className="mt-4 block text-heading font-semibold">{use}</span>
          </li>
        ))}
      </ul>
    </GuideSection>
  )
}
