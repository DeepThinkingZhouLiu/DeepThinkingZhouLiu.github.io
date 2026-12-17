import { useEffect, useRef } from 'react'

export default function AnimatedNumber({ value, enabled }: { value: string; enabled: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = ref.current
    const match = value.match(/\d+(?:\.\d+)?/)
    if (!element || !enabled || !match) return

    const target = Number(match[0])
    const digits = match[0].startsWith('0') ? match[0].length : 0
    const decimals = (match[0].split('.')[1] ?? '').length
    let frame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const update = (now: number) => {
        const progress = Math.max(0, Math.min((now - start) / 1250, 1))
        const eased = 1 - (1 - progress) ** 4
        const number = (target * eased).toFixed(decimals).padStart(digits, '0')
        element.textContent = value.replace(match[0], number)
        if (progress < 1) frame = requestAnimationFrame(update)
      }
      frame = requestAnimationFrame(update)
    }, { threshold: 0.7 })
    observer.observe(element)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      element.textContent = value
    }
  }, [value, enabled])

  return <span aria-label={value}><span ref={ref} aria-hidden="true">{value}</span></span>
}
