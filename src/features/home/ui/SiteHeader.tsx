import { Menu, Phone, X } from 'lucide-react'
import { AnimatePresence, motion, MotionConfig, useMotionValueEvent, useScroll } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { business } from '../../shared/data/business'
import { Button } from '../../shared/ui/Button'
import { Logo } from '../../shared/ui/Logo'
import { links } from '../data/links'

/** The linked section that crosses the middle of the screen, if there is one. */
function sectionInView() {
  const middle = innerHeight / 2
  return links.find(({ id }) => {
    const box = document.getElementById(id)?.getBoundingClientRect()
    return box && box.top <= middle && box.bottom > middle
  })?.id
}

const spring = { type: 'spring', stiffness: 320, damping: 32 } as const

/**
 * Floats over the page. It hides while the visitor scrolls down past the hero and comes back when they scroll up.
 * On small screens the bar opens downwards into a menu.
 */
export function SiteHeader() {
  const [solid, setSolid] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState<string>()
  const toggle = useRef<HTMLButtonElement>(null)
  const destination = useRef<string>(undefined)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (y) => {
    const moved = y - (scrollY.getPrevious() ?? 0)
    const pastHero = (document.querySelector('main')?.getBoundingClientRect().top ?? 0) < 80
    setSolid(y > 40)
    setCurrent(sectionInView())
    if (!pastHero || moved < -2) setHidden(false)
    else if (moved > 2) setHidden(true)
  })

  useEffect(() => {
    if (!open) return
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    addEventListener('keydown', close)
    return () => removeEventListener('keydown', close)
  }, [open])

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        initial={false}
        animate={{ y: hidden && !open ? '-190%' : '0%' }}
        transition={spring}
        onFocusCapture={() => setHidden(false)}
        className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 text-white sm:px-5 sm:pt-4 [&_:focus-visible]:outline-white"
      >
        <div
          className={`pointer-events-auto mx-auto overflow-hidden rounded-[2rem] transition-[max-width,background-color,box-shadow] duration-500 motion-reduce:transition-none ${
            solid || open ? 'max-w-5xl bg-ink shadow-[0_12px_40px_rgb(42_18_45/0.35)] ring-1 ring-white/20' : 'max-w-7xl bg-ink/0'
          }`}
        >
          <div className="flex h-16 items-center justify-between gap-4 pr-2 pl-3 sm:pl-5">
            <a href="#top" aria-label={`${business.name}, back to top`} onClick={() => setOpen(false)} className="group rounded-full py-2">
              <Logo />
            </a>
            <nav aria-label="Main" className="hidden lg:block">
              <ul className="flex">
                {links.map(({ id, label }) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      aria-current={current === id ? 'true' : undefined}
                      className={`relative block rounded-full px-4 py-2.5 font-medium transition-colors ${
                        current === id ? 'text-ink' : 'hover:text-glow'
                      }`}
                    >
                      {current === id && (
                        <motion.span layoutId="current-section" transition={spring} className="absolute inset-0 rounded-full bg-glow" />
                      )}
                      <span className="relative">{label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex items-center gap-2">
              <Button href={business.phoneHref} icon={Phone} className="tabular-nums max-sm:hidden">
                {business.phone}
              </Button>
              <button
                ref={toggle}
                type="button"
                aria-expanded={open}
                aria-controls="site-menu"
                aria-label={open ? 'Close menu' : 'Open menu'}
                onClick={() => setOpen(!open)}
                className="flex size-12 cursor-pointer items-center justify-center rounded-full bg-white text-ink lg:hidden"
              >
                {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
              </button>
            </div>
          </div>
          <AnimatePresence
            initial={false}
            onExitComplete={() => {
              // Closing the menu cancels a scroll that has already started, so the jump waits for it.
              if (destination.current) location.hash = destination.current
              destination.current = undefined
            }}
          >
            {open && (
              <motion.nav
                id="site-menu"
                aria-label="Main"
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                transition={{ duration: 0.4, ease: [0.3, 0, 0.1, 1] }}
                className="overflow-hidden lg:hidden"
              >
                <ul className="px-5 pt-3 pb-6">
                  {links.map(({ id, label }, index) => (
                    <motion.li
                      key={id}
                      initial={{ opacity: 0, x: -30 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ ...spring, delay: 0.08 + index * 0.05 }}
                    >
                      <a
                        href={`#${id}`}
                        onClick={(event) => {
                          event.preventDefault()
                          destination.current = id
                          setOpen(false)
                        }}
                        className="type-headline block py-2.5 text-3xl"
                      >
                        {label}
                      </a>
                    </motion.li>
                  ))}
                  <li className="mt-5">
                    <Button href={business.phoneHref} icon={Phone} className="w-full tabular-nums">
                      Call {business.phone}
                    </Button>
                  </li>
                </ul>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </motion.header>
    </MotionConfig>
  )
}
