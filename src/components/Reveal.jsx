import { useEffect, useState } from "react"

/**
 * Fades/slides an element in after `delay` ms.
 * Uses animation fill "both", so it stays hidden until its turn.
 */
export function Reveal({ delay = 0, as: Tag = "div", className = "", children, ...rest }) {
  return (
    <Tag className={`animate-fade-up ${className}`} style={{ animationDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  )
}

/** Counts 0 → value once, then renders the live value from then on. */
export function CountUp({ value, delay = 0, duration = 1100, className = "" }) {
  const [display, setDisplay] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const startValue = value
    let raf
    const timer = setTimeout(() => {
      const started = performance.now()
      const tick = (now) => {
        const p = Math.min(1, (now - started) / duration)
        const eased = 1 - Math.pow(1 - p, 3)
        setDisplay(Math.round(startValue * eased))
        if (p < 1) {
          raf = requestAnimationFrame(tick)
        } else {
          setDone(true)
        }
      }
      raf = requestAnimationFrame(tick)
    }, delay)

    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(raf)
    }
    // capture the mount value; later changes come straight through via `done`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <span className={className}>{done ? value : display}</span>
}
