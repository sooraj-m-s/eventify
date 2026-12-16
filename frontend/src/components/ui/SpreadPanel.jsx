import { useLayoutEffect, useRef, useState } from "react"

/**
 * Dropdown panel that opens as a circle spreading out from its trigger (same feel as the
 * theme switch) and closes by shrinking back into it. Stays mounted until the close
 * animation has finished.
 *
 * open       – whether the panel should be shown
 * originRef  – ref to the trigger element the circle grows from
 */
const SpreadPanel = ({ open, originRef, className = "", children, duration = 420, ...rest }) => {
  const [mounted, setMounted] = useState(open)
  const panelRef = useRef(null)
  const animRef = useRef(null)

  // Mount as soon as we are asked to open (render-time state update, no extra frame).
  if (open && !mounted) setMounted(true)

  useLayoutEffect(() => {
    const el = panelRef.current
    if (!el) return

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    if (reduceMotion || !el.animate) {
      if (!open) setMounted(false)
      return
    }

    // Circle centre = trigger centre, in the panel's own coordinates.
    const p = el.getBoundingClientRect()
    const o = originRef?.current?.getBoundingClientRect()
    const x = o ? o.left + o.width / 2 - p.left : p.width
    const y = o ? o.top + o.height / 2 - p.top : 0
    const r = Math.hypot(Math.max(x, p.width - x), Math.max(y, p.height - y)) + 2
    const frames = [
      { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0.6 },
      { clipPath: `circle(${r}px at ${x}px ${y}px)`, opacity: 1 },
    ]

    animRef.current?.cancel()
    if (open) {
      animRef.current = el.animate(frames, { duration, easing: "cubic-bezier(0.22, 1, 0.36, 1)" })
    } else {
      const anim = el.animate([...frames].reverse(), {
        duration: Math.round(duration * 0.75),
        easing: "cubic-bezier(0.55, 0, 0.75, 0.2)",
        fill: "forwards",
      })
      anim.onfinish = () => setMounted(false)
      animRef.current = anim
    }
  }, [open, mounted, originRef, duration])

  if (!mounted) return null
  return (
    <div ref={panelRef} className={className} {...rest}>
      {children}
    </div>
  )
}

export default SpreadPanel
