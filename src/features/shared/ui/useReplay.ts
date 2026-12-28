import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useState, type RefObject } from 'react'

/**
 * Tells an entrance animation when to play. It turns on once enough of the element shows, and off
 * again only when the element is fully off screen, so it replays without anyone seeing it rewind.
 * Visitors who ask for less motion always get the finished state.
 */
export function useReplay(element: RefObject<HTMLElement | null>, amount: number) {
  const still = useReducedMotion()
  const inFocus = useInView(element, { amount })
  const onScreen = useInView(element)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (inFocus) setPlaying(true)
    else if (!onScreen) setPlaying(false)
  }, [inFocus, onScreen])

  return Boolean(still) || playing
}
