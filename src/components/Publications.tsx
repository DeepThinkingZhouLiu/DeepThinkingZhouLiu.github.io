import { useRef, useState } from 'react'
import { selectedPapers, preprints } from '../content/profile'
import PublicationLinks from './PublicationLinks'
import './publications.css'

const papers = [
  ...selectedPapers.map(paper => ({ ...paper, status: 'Accepted' })),
  ...preprints.map(paper => ({ ...paper, status: 'Preprints', projectLead: false })),
]
const years = [...new Set(papers.map(p => p.year))].sort((a, b) => b - a)

function isFirst(paper: typeof papers[number]) {
  return paper.role === 'First author' || paper.role === 'Co-first author'
}

const groups = [
  { title: 'Accepted · First & co-first authorship', items: papers.filter(p => p.status === 'Accepted' && isFirst(p)) },
  { title: 'Accepted · Other contributions', items: papers.filter(p => p.status === 'Accepted' && !isFirst(p)) },
  { title: 'Preprints', items: papers.filter(p => p.status === 'Preprints') },
]

export default function Publications() {
  const [status, setStatus] = useState('All')
  const [role, setRole] = useState('All roles')
  const [year, setYear] = useState('All years')
  const section = useRef<HTMLElement>(null)
  const matchesYear = (p: typeof papers[number]) => year === 'All years' || String(p.year) === year
  function matchesRole(paper: typeof papers[number]) {
    if (role === 'All roles') return true
    if (role === 'First / co-first') return isFirst(paper)
    if (role === 'Other roles') return !isFirst(paper)
    return paper.role === role
  }
  const matches = (p: typeof papers[number]) => matchesYear(p) && matchesRole(p) && (status === 'All' || p.status === status)
  const count = papers.filter(matches).length

  // 桌面筛选栏会随滚动停靠，切换时让首条结果回到视口。
  function showResults() {
    if (section.current && section.current.getBoundingClientRect().top < -60) {
      section.current.scrollIntoView({ behavior: 'instant' })
    }
  }

  function reset() {
    showResults()
    setStatus('All')
    setRole('All roles')
    setYear('All years')
  }

  return (
    <section id="papers" ref={section} className="band" aria-labelledby="papers-title">
      <div className="paper-controls">
        <h2 id="papers-title">Selected<br/> publications</h2>
        <div className="statuses" role="group" aria-label="Publication status">
          {['All', 'Accepted', 'Preprints'].map(label => (
            <button key={label} type="button" aria-pressed={status === label}
              onClick={() => { showResults(); setStatus(label) }}>
              {label}
              <span>{papers.filter(p => matchesYear(p) && matchesRole(p) && (label === 'All' || p.status === label)).length}</span>
            </button>
          ))}
        </div>
        <div className="paper-selects">
          <label>Authorship
            <select value={role} onChange={e => { showResults(); setRole(e.target.value) }}>
              <option>All roles</option>
              <option>First / co-first</option>
              <option>First author</option>
              <option>Co-first author</option>
              <option>Other roles</option>
            </select>
          </label>
          <label>Year
            <select value={year} onChange={e => { showResults(); setYear(e.target.value) }}>
              <option>All years</option>
              {years.map(y => <option key={y}>{y}</option>)}
            </select>
          </label>
        </div>
        <div className="filter-summary">
          <span role="status">{count} {count === 1 ? 'paper' : 'papers'}</span>
          {count > 0 && count !== papers.length && <button type="button" onClick={reset}>Clear filters</button>}
        </div>
      </div>
      <div className="paper-results" key={[status, role, year].join('-')}>
        {count === 0 && <p>No papers match these filters. <button type="button" onClick={reset}>Show all papers</button></p>}
        {groups.map(group => {
          const items = group.items.filter(matches)
          if (!items.length) return null
          return (
            <section className="paper-group" key={group.title} aria-label={group.title}>
              <h3>{group.title} <span>{items.length}</span></h3>
              {items.map(paper => (
                <article key={paper.title} data-spotlight>
                  <span className="card-spotlight" aria-hidden="true" />
                  <div className="meta"><strong>{paper.venue}</strong> · {paper.ccf} · {paper.distinction}</div>
                  <h4>{paper.title}</h4>
                  <div className="byline">
                    <span>{paper.role}{paper.projectLead && paper.role !== 'Project leader' && ' · Project lead'}</span>
                    <PublicationLinks links={paper.links} title={paper.title} />
                  </div>
                </article>
              ))}
            </section>
          )
        })}
      </div>
    </section>
  )
}
