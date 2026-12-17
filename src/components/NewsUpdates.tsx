import { useState } from 'react'
import type { NewsUpdate } from '../content/news'

export default function NewsUpdates({ items }: { items: NewsUpdate[] }) {
  const [all, setAll] = useState(false)
  return (
    <section id="news" className="band">
      <div>
        <h2>News</h2>
        <button aria-expanded={all} aria-controls="updates" onClick={() => setAll(!all)}>
          {all ? 'Show less −' : 'View all news +'}
        </button>
      </div>
      <div id="updates">
        {items.slice(0, all ? items.length : 4).map(item =>
          <details key={item.title}>
            <summary><time>{item.date}</time><span>{item.title}</span></summary>
            <p>{item.detail} {item.href && <a href={item.href}>Publications ↓</a>}</p>
          </details>
        )}
      </div>
    </section>
  )
}
