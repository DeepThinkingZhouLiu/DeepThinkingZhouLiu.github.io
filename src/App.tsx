import { useRef } from 'react'
import AnimatedNumber from './components/motion/AnimatedNumber'
import ParticleField from './components/motion/ParticleField'
import { useMotionPreference } from './components/motion/useMotionPreference'
import { usePageMotion } from './components/motion/usePageMotion'
import './components/motion/motion.css'
import Landscape from './components/Landscape'
import NewsUpdates from './components/NewsUpdates'
import Publications from './components/Publications'
import { newsUpdates } from './content/news'
import {
  contactLinks,
  currentHighlights,
  experience,
  focusAreas,
  profile,
  projects,
  publicationIndexes,
} from './content/profile'

const navItems = [
  { label: 'News', href: '#news' },
  { label: 'Publications', href: '#papers' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#work' },
  { label: 'Contact', href: '#contact' },
]

const hitsDashboardUrl = 'https://hits.sh/deepthinkingzhouliu.github.io/'
const hitsBadgeUrl =
  'https://hits.sh/deepthinkingzhouliu.github.io.svg?style=flat-square&label=page%20views&color=8f1d2c&labelColor=262626'

function ProfileLinks() {
  return <div className="links">
    {[...contactLinks, ...publicationIndexes].map(link =>
      <a key={link.label} href={link.href} target={link.href.startsWith('https') ? '_blank' : undefined} rel="noreferrer">
        {link.label} <span aria-hidden="true">↗</span>
      </a>
    )}
  </div>
}

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  const motion = useMotionPreference()
  usePageMotion(root, motion.enabled)

  return (
    <div id="top" ref={root} className={motion.enabled ? 'motion-enabled' : undefined}>
      <div className="reading-progress" aria-hidden="true" />
      <header>
        <div className="wrap">
          <a className="brand" href="#top"><span lang="zh">洲</span>{profile.name}</a>
          <nav aria-label="Primary">
            {navItems.map(item => <a key={item.href} href={item.href}>{item.label}</a>)}
          </nav>
          <button className="motion-toggle" type="button" onClick={motion.toggle}
            aria-pressed={motion.enabled} aria-label="Page motion" disabled={motion.reduced}
            title={motion.reduced ? 'Reduced motion follows your device settings' : 'Toggle page motion'}>
            <span aria-hidden="true"><i/><i/><i/><i/></span>
            {motion.enabled ? 'Motion on' : 'Motion off'}
          </button>
        </div>
      </header>
      <main className="wrap">
        <section className="intro">
          <div>
            <p className="eyebrow">Peking University · Beijing</p>
            <h1 aria-label={profile.navigationTitle}>
              {Array.from(profile.name, (letter, i) => (
                <span key={i} aria-hidden="true" className="hero-letter" style={{ animationDelay: i * 55 + 'ms' }}>
                  {letter === ' ' ? '\u00a0' : letter}
                </span>
              ))} <span lang="zh">{profile.nameNative}</span>
            </h1>
            <p className="bio">I study how AI agents learn from feedback, use tools and improve their own workflows.</p>
            <p className="affiliation">I’m a PhD student in Data Science and Engineering, advised by <a href={profile.advisor.href}>{profile.advisor.name}</a>. I also work on agent training at ByteDance Volcano Engine.</p>
            <ProfileLinks />
          </div>
          <div className="scene">
            {motion.enabled && <ParticleField enabled />}
            <Landscape />
          </div>
        </section>
        <div className="stats">
          {currentHighlights.map(item => <div key={item.label}><strong><AnimatedNumber value={item.value} enabled={motion.enabled} /></strong>{item.label}</div>)}
        </div>
        <NewsUpdates items={newsUpdates} />
        <Publications />
        <section id="projects" className="band">
          <h2>Open source</h2>
          <div>
            {projects.map(project => <article key={project.name} data-spotlight>
              <span className="card-spotlight" aria-hidden="true" />
              <h3><img className="project-icon" src={project.icon} alt="" loading="lazy"/><a href={project.href} target="_blank" rel="noreferrer">{project.name} ↗</a></h3>
              <p>{project.summary}</p>
              <div className="meta">{project.stack} · ★ {project.stars}</div>
              {project.details && <details><summary>Technical details</summary>
                <ul>{project.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
              </details>}
            </article>)}
          </div>
        </section>
        <section id="work" className="band">
          <h2>Experience</h2>
          <div>
            {experience.map(item => <article key={item.org}>
              <div className="meta">{item.period} · {item.location}</div>
              <h3><img src={item.icon} alt="" />{item.org}</h3>
              <strong>{item.role}</strong>
              <ul>{item.bullets.map(text => <li key={text}>{text}</li>)}</ul>
            </article>)}
          </div>
        </section>
        <section className="band">
          <h2>Research interests</h2>
          <ul className="topics">{focusAreas.map(area => <li key={area}>{area}</li>)}</ul>
        </section>
      </main>
      <footer id="contact">
        <div className="wrap">
          <h2>Contact</h2>
          <p>{profile.collaboration}</p>
          <ProfileLinks />
          <div className="bottom">
            <a href={hitsDashboardUrl}><img src={hitsBadgeUrl} alt="Page views" loading="lazy" /></a>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
