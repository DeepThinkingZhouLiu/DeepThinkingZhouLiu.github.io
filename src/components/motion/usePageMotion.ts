import { useEffect } from 'react'
import type { RefObject } from 'react'

export function usePageMotion(ref: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const root = ref.current
    if (!root || !enabled) return

    const animations = new Set<Animation>()
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (!entry.isIntersecting) return
        observer.unobserve(entry.target)
        const animation = entry.target.animate(
          [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 650, delay: Math.min(index * 65, 260), easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' },
        )
        animations.add(animation)
        animation.finished.then(() => animations.delete(animation)).catch(() => {})
      })
    }, { threshold: 0.12 })

    // 只移动内容层，不移动列表条目本身，保持滚动区域的高度计算稳定。
    root.querySelectorAll(
      '.section-heading, .profile-facts, .news-copy, .publication-list > li > article, .preprint-list > li > article, .project-item > div, .experience-item > div',
    ).forEach((element) => observer.observe(element))

    let frame = 0
    let active: HTMLElement | null = null
    let pointer = { x: 0, y: 0 }

    const reset = () => {
      active?.classList.remove('is-spotlit')
      active?.querySelector<HTMLElement>('.project-icon')?.style.removeProperty('transform')
      active = null
      cancelAnimationFrame(frame)
      frame = 0
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const target = event.target instanceof Element
        ? event.target.closest<HTMLElement>('[data-spotlight]')
        : null
      if (target !== active) {
        reset()
        active = target
        active?.classList.add('is-spotlit')
      }
      if (!active) return
      pointer = { x: event.clientX, y: event.clientY }
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (!active) return
        const bounds = active.getBoundingClientRect()
        const x = pointer.x - bounds.left
        const y = pointer.y - bounds.top
        const light = active.querySelector<HTMLElement>('.card-spotlight')
        const icon = active.querySelector<HTMLElement>('.project-icon')
        if (light) light.style.transform = `translate3d(${x - 160}px, ${y - 160}px, 0)`
        if (icon) {
          const offset = (x / bounds.width - 0.5) * 2
          icon.style.transform = `perspective(400px) rotateY(${offset * 12}deg) rotateZ(${offset * 4}deg) translateY(-3px)`
        }
      })
    }
    root.addEventListener('pointermove', move, { passive: true })
    root.addEventListener('pointerleave', reset)
    window.addEventListener('blur', reset)

    return () => {
      reset()
      observer.disconnect()
      animations.forEach((animation) => animation.cancel())
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', reset)
      window.removeEventListener('blur', reset)
    }
  }, [ref, enabled])
}
