import { FileText, Phone } from 'lucide-react'
import { business } from '../../shared/data/business'
import { Button } from '../../shared/ui/Button'

/** Sticks to the bottom of the screen on phones once the header has scrolled away. */
export function MobileCallBar() {
  return (
    <div className="sticky bottom-0 z-10 grid grid-cols-2 gap-3 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgb(42_18_45/0.12)] md:hidden">
      <Button href={business.phoneHref} icon={Phone} className="px-3 whitespace-nowrap">
        Call now
      </Button>
      <Button href="#quote" variant="secondary" icon={FileText} className="px-3 whitespace-nowrap">
        Get a quote
      </Button>
    </div>
  )
}
