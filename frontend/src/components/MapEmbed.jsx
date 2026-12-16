import { useEffect, useRef, useState } from "react"

// Google Maps embed that stays sized to its box. The embed lays itself out once on load
// and does not always reflow when the iframe is resized (window resize, phone rotation,
// DevTools device mode), leaving the map stuck in a corner. Remount it whenever the
// container width settles at a noticeably different size.
const MapEmbed = ({ src, title = "Map", className = "" }) => {
  const boxRef = useRef(null)
  const [width, setWidth] = useState(null)

  useEffect(() => {
    const el = boxRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    let timer
    let last = Math.round(el.getBoundingClientRect().width)
    setWidth(last)
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width)
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (Math.abs(w - last) >= 24) {
          last = w
          setWidth(w)
        }
      }, 250)
    })
    ro.observe(el)
    return () => {
      clearTimeout(timer)
      ro.disconnect()
    }
  }, [])

  return (
    <div ref={boxRef} className={`relative h-full w-full ${className}`}>
      {width !== null && (
        <iframe
          key={width}
          title={title}
          className="absolute inset-0 h-full w-full border-0"
          src={src}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      )}
    </div>
  )
}

export default MapEmbed
