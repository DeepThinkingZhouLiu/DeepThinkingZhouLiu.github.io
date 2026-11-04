import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import './ScrollList.css'

type ScrollListProps = {
  as: 'ol' | 'ul'
  className: string
  label: string
  visibleItems: number
  children: ReactNode
}

function ScrollList({ as: List, className, label, visibleItems, children }: ScrollListProps) {
  const viewportRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    const list = viewport?.firstElementChild
    if (!viewport || !list) return

    let frame = 0

    const measure = () => {
      const items = Array.from(list.children)
      const lastVisibleItem = items[visibleItems - 1]
      if (items.length <= visibleItems || !lastVisibleItem) {
        viewport.style.removeProperty('max-height')
        viewport.removeAttribute('tabindex')
        return
      }

      // 按完整条目测量；窗口宽度和字体变化时重新计算，避免截断最后一条。
      const height = Math.ceil(
        lastVisibleItem.getBoundingClientRect().bottom - list.getBoundingClientRect().top,
      )
      viewport.style.maxHeight = `${height}px`
      viewport.tabIndex = 0
    }

    measure()
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    })
    observer.observe(list)
    Array.from(list.children).slice(0, visibleItems).forEach((item) => observer.observe(item))

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [children, visibleItems])

  return (
    <div ref={viewportRef} className="scroll-list" role="region" aria-label={label}>
      <List className={className}>{children}</List>
    </div>
  )
}

export default ScrollList
