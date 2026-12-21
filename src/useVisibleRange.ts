import { type RefObject, useCallback, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { holdPlace } from './holdPlace'

const STEP = 60
/** Draw this many pixels beyond the screen in both directions. */
const MARGIN = 1500

/**
 * Every message is in memory, but drawing 10 years of them at once would freeze a phone.
 * This picks the stretch around the screen, growing and trimming it as you scroll.
 */
export function useVisibleRange(count: number, scroller: RefObject<HTMLElement | null>) {
  const [range, setRange] = useState({ from: Math.max(0, count - STEP), to: count })
  const restore = useRef<(() => void) | null>(null)

  const adjust = useCallback(() => {
    const box = scroller.current!
    const view = box.getBoundingClientRect()
    const top = (id: number) => document.getElementById(`m-${id}`)?.getBoundingClientRect().top ?? 0
    let { from, to } = range

    if (box.scrollTop < MARGIN) from = Math.max(0, from - STEP)
    else while (to - from > 2 * STEP && top(from + STEP) < view.top - 3 * MARGIN) from += STEP

    if (box.scrollHeight - box.scrollTop - box.clientHeight < MARGIN) to = Math.min(count, to + STEP)
    else while (to - from > 2 * STEP && top(to - STEP) > view.bottom + 3 * MARGIN) to -= STEP

    if (from === range.from && to === range.to) return
    restore.current = holdPlace(box)
    flushSync(() => setRange({ from, to }))
  }, [count, range, scroller])

  useLayoutEffect(() => {
    restore.current?.()
    restore.current = null
    // One step may not have been enough to fill the margin.
    const frame = requestAnimationFrame(adjust)
    return () => cancelAnimationFrame(frame)
  }, [adjust])

  /** Draw the messages around this one, ready to scroll to. */
  const drawAround = useCallback(
    (id: number) =>
      flushSync(() => setRange({ from: Math.max(0, id - STEP), to: Math.min(count, id + STEP) })),
    [count],
  )

  return { ...range, adjust, drawAround }
}
