import { useEffect, useRef } from 'react'

type Dot = { x: number; y: number; phase: number }
type Ripple = { x: number; y: number; start: number }

export default function ParticleField({ enabled }: { enabled: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    const context = canvas?.getContext('2d')
    if (!canvas || !host || !context) return

    let width = 0
    let height = 0
    let dots: Dot[] = []
    let ripples: Ripple[] = []
    let frame = 0
    let lastFrame = 0
    let visible = false
    let pointer: { x: number; y: number } | null = null
    const coarse = window.matchMedia('(pointer: coarse)')

    const draw = (now: number) => {
      context.clearRect(0, 0, width, height)
      const time = enabled ? now / 1600 : 0
      ripples = ripples.filter((ripple) => now - ripple.start < 1500)

      dots.forEach((dot) => {
        let x = dot.x + (enabled ? Math.sin(time + dot.phase) * 3.5 : 0)
        let y = dot.y + (enabled ? Math.cos(time * 0.8 + dot.phase) * 3.5 : 0)
        let energy = 0
        if (pointer && enabled) {
          const dx = x - pointer.x
          const dy = y - pointer.y
          const distance = Math.hypot(dx, dy)
          const force = Math.max(0, 1 - distance / 155)
          x += (dx / (distance || 1)) * force * 26
          y += (dy / (distance || 1)) * force * 26
          energy = force
        }
        for (const ripple of ripples) {
          const dx = x - ripple.x
          const dy = y - ripple.y
          const distance = Math.hypot(dx, dy)
          const age = (now - ripple.start) / 1500
          const force = Math.exp(-(((distance - age * 620) / 36) ** 2)) * (1 - age)
          x += dx / (distance || 1) * force * 24
          y += dy / (distance || 1) * force * 24
          energy = Math.max(energy, force)
        }
        const fade = Math.min(1, x / (width * 0.26)) * Math.min(1, y / 65, (height - y) / 65)
        context.fillStyle = `rgba(143,29,44,${Math.max(0, fade) * (0.21 + energy * 0.60)})`
        context.beginPath()
        context.arc(x, y, 1 + energy * 1.6, 0, Math.PI * 2)
        context.fill()
        if (energy > 0.25) {
          context.strokeStyle = `rgba(175,90,49,${energy * fade * 0.25})`
          context.beginPath()
          context.moveTo(x - 5 - energy * 5, y)
          context.lineTo(x + 5 + energy * 5, y)
          context.stroke()
        }
      })
    }

    const tick = (now: number) => {
      frame = 0
      if (!enabled || !visible || document.hidden) return
      // 只在首屏可见时以 30fps 绘制，离开视口和切换标签页时停止。
      if (now - lastFrame >= 32) {
        lastFrame = now
        draw(now)
      }
      frame = requestAnimationFrame(tick)
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      frame = 0
      const running = enabled && visible && !document.hidden
      canvas.dataset.active = String(running)
      host.dataset.motionVisible = String(running)
      if (running) frame = requestAnimationFrame(tick)
      else draw(performance.now())
    }
    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      width = bounds.width
      height = bounds.height
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      const spacing = coarse.matches ? 34 : 27
      dots = []
      for (let y = 18; y < height; y += spacing) {
        for (let x = 15; x < width; x += spacing) {
          dots.push({ x, y, phase: (x * 0.17 + y * 0.09) % (Math.PI * 2) })
        }
      }
      draw(performance.now())
    }
    const move = (event: PointerEvent) => {
      if (!enabled || event.pointerType === 'touch') return
      const bounds = canvas.getBoundingClientRect()
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
      host.style.setProperty('--pan-x', (pointer.x / bounds.width - .5) * 36 + 'px')
      host.style.setProperty('--pan-y', (pointer.y / bounds.height - .5) * 24 + 'px')
    }
    const leave = () => {
      pointer = null
      host.style.removeProperty('--pan-x')
      host.style.removeProperty('--pan-y')
    }
    const burst = (event: PointerEvent) => {
      if (!enabled || event.button !== 0) return
      const bounds = canvas.getBoundingClientRect()
      ripples.push({ x: event.clientX - bounds.left, y: event.clientY - bounds.top, start: performance.now() })
      ripples = ripples.slice(-4)
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    visibilityObserver.observe(host)
    host.addEventListener('pointermove', move, { passive: true })
    host.addEventListener('pointerleave', leave)
    host.addEventListener('pointerdown', burst, { passive: true })
    document.addEventListener('visibilitychange', sync)
    resize()

    return () => {
      cancelAnimationFrame(frame)
      leave()
      delete host.dataset.motionVisible
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
      host.removeEventListener('pointerdown', burst)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [enabled])

  return <canvas ref={ref} className="particle-field" aria-hidden="true" />
}
