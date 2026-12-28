import { business } from '../data/business'

/** The three-bar mark from the favicon, with the name. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`type-headline inline-flex items-center gap-2.5 text-xl ${className}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7 shrink-0" strokeWidth="4.5" strokeLinecap="round">
        <path d="M4 5h16M4 19h16" className="stroke-current" />
        <path d="M4 12h16" className="stroke-accent transition-[d] duration-300 group-hover:[d:path('M9_12h11')] motion-reduce:transition-none" />
      </svg>
      {business.name}
    </span>
  )
}
