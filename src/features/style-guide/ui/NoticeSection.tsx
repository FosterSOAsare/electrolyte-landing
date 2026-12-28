import { Notice } from '../../shared/ui/Notice'
import { GuideSection } from './GuideSection'

export function NoticeSection() {
  return (
    <GuideSection id="notices" title="Notices" tone="panel" intro="Say what happened first, then what to do next.">
      <div className="grid gap-4 lg:grid-cols-3">
        <Notice tone="success" title="Quote request sent">
          We'll call you on the number you gave us.
        </Notice>
        <Notice tone="error" title="Your request wasn't sent">
          Check your connection and send it again, or call us instead.
        </Notice>
        <Notice tone="info" title="Smell burning or see sparks?">
          Turn the power off at the fuse board if it's safe to reach, then call us.
        </Notice>
      </div>
    </GuideSection>
  )
}
