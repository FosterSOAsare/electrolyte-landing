import type { LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

type SharedProps = {
  variant?: 'primary' | 'secondary' | 'light' | 'quiet'
  icon?: LucideIcon
  children: ReactNode
}

type ButtonProps = SharedProps &
  (
    | ({ href: string } & Omit<ComponentProps<'a'>, 'href'>)
    | ({ href?: undefined } & ComponentProps<'button'>)
  )

const base =
  'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-6 py-2.5 font-semibold transition-colors disabled:cursor-not-allowed disabled:bg-panel disabled:text-muted'

const variants = {
  primary: 'bg-accent text-ink enabled:hover:bg-accent-dark [a&]:hover:bg-accent-dark',
  secondary:
    'bg-ink text-white enabled:hover:bg-brand [a&]:hover:bg-brand',
  light: 'bg-white text-ink enabled:hover:bg-panel [a&]:hover:bg-panel',
  quiet:
    'text-brand underline decoration-2 underline-offset-4 enabled:hover:bg-panel [a&]:hover:bg-panel',
}

/** Renders a link when `href` is set, otherwise a button. */
export function Button({
  variant = 'primary',
  icon: Icon,
  children,
  className = '',
  ...props
}: ButtonProps) {
  const classes = `${base} ${variants[variant]} ${className}`
  const content = (
    <>
      {Icon && <Icon aria-hidden="true" className="size-5 shrink-0" />}
      {children}
    </>
  )

  if (props.href !== undefined) {
    return (
      <a className={classes} {...props}>
        {content}
      </a>
    )
  }

  return (
    <button type="button" className={classes} {...props}>
      {content}
    </button>
  )
}
