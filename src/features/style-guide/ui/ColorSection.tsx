import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { GuideSection } from './GuideSection'

const colors = [
  { name: 'Brand', hex: '#4B1D4F', use: 'Large blocks, links and icons', classes: 'bg-brand text-white col-span-2 min-h-64 lg:col-span-7 lg:row-span-2' },
  { name: 'Accent', hex: '#FF7A66', use: 'Call and quote buttons only', classes: 'bg-accent text-ink col-span-2 min-h-44 lg:col-span-5 lg:min-h-64' },
  { name: 'Accent dark', hex: '#F5634D', use: 'Button hover', classes: 'bg-accent-dark text-ink min-h-40 lg:col-span-2' },
  { name: 'Danger', hex: '#B3261E', use: 'Errors', classes: 'bg-danger text-white min-h-40 lg:col-span-3' },
  { name: 'Ink', hex: '#2A122D', use: 'Text', classes: 'bg-ink text-white min-h-40 lg:col-span-4' },
  { name: 'Muted', hex: '#6B5570', use: 'Secondary text', classes: 'bg-muted text-white min-h-40 lg:col-span-3' },
  { name: 'Line', hex: '#D3C3D2', use: 'Dividers', classes: 'bg-line text-ink min-h-40 lg:col-span-2' },
  { name: 'Panel', hex: '#F6EFF5', use: 'Quiet backgrounds', classes: 'bg-panel text-ink min-h-40 lg:col-span-3' },
]

export function ColorSection() {
  const [copied, setCopied] = useState<string | null>(null)

  async function copy(hex: string) {
    try {
      await navigator.clipboard.writeText(hex)
      setCopied(hex)
    } catch {
      setCopied(null)
    }
  }

  return (
    <GuideSection
      id="color"
      title="Color"
      intro="Plum fills the space and coral asks for the call. Select a color to copy its code."
    >
      <ul className="grid grid-cols-2 overflow-hidden rounded-3xl lg:grid-cols-12">
        {colors.map(({ name, hex, use, classes }) => {
          const Icon = copied === hex ? Check : Copy
          return (
            <li key={hex} className={`flex ${classes}`}>
              <button
                type="button"
                onClick={() => copy(hex)}
                className="flex flex-1 cursor-pointer flex-col justify-between p-4 text-left -outline-offset-6 focus-visible:outline-current sm:p-6"
              >
                <span className="flex items-center gap-2 text-sm tabular-nums">
                  <Icon aria-hidden="true" className="size-4" />
                  {copied === hex ? 'Copied' : hex}
                </span>
                <span>
                  <span className="block text-heading font-semibold">{name}</span>
                  <span className="block text-sm">{use}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </GuideSection>
  )
}
