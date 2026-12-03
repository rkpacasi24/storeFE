import { useLayoutEffect, useRef, useState } from 'react'

/**
 * Rendered width of an element, kept current with a ResizeObserver. `client` leaves out
 * the border and the vertical scrollbar, i.e. the width its content really gets.
 */
export const useElementWidth = <T extends HTMLElement>(box: 'border' | 'client' = 'border') => {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = () => setWidth(box === 'client' ? element.clientWidth : element.getBoundingClientRect().width)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [box])

  return [ref, width] as const
}
