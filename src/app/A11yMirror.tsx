import { useEffect, useRef, useState } from 'react'
import { HOLO_CATEGORIES, HOLO_LABELS } from '../config/sections'
import { aboutChoices, skillGroups } from '../content/about'
import { contact } from '../content/contact'
import { experience } from '../content/experience'
import { profile } from '../content/profile'
import { projects } from '../content/projects'
import { FAME_KIND_LABELS, wallOfFame } from '../content/wallOfFame'
import { toggleTheme } from '../shell/theme'
import { RESUME_URL, resumeAvailable } from '../shell/unsupported'
import { useAppStore } from '../state/store'
import { useNavStore } from '../state/nav'
import { describeLocation } from './describeLocation'

/**
 * The accessibility and SEO mirror (plan §3.6): the whole portfolio as plain semantic
 * HTML, generated from the same content as the 3D scene, including everything that sits
 * behind dives and clicks there. It is visually hidden for sighted mouse and touch users;
 * screen readers read it, and keyboard users who Tab into it see it as a text version.
 * A live region announces where the visitor is in the 3D tour.
 */
export function A11yMirror() {
  const [hasResume, setHasResume] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    resumeAvailable().then((ok) => {
      if (!cancelled) setHasResume(ok)
    })
    return () => {
      cancelled = true
    }
  }, [])

  // Esc leaves the text version (back to the 3D tour's keyboard controls).
  useEffect(() => {
    const node = root.current
    if (!node) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      ;(document.activeElement as HTMLElement | null)?.blur()
    }
    node.addEventListener('keydown', onKey)
    return () => node.removeEventListener('keydown', onKey)
  }, [])

  const dark = useAppStore((state) => state.theme) === 'dark'
  const external = { target: '_blank', rel: 'noopener noreferrer' } as const
  return (
    <div className="a11y-mirror" ref={root}>
      <LiveLocation />
      <main aria-label="Text version of the portfolio">
        <p className="a11y-mirror__note">
          Text version of the 3D office. Press Escape to go back to the 3D tour.
        </p>
        <p>
          <button type="button" className="a11y-mirror__theme" onClick={toggleTheme}>
            Switch to {dark ? 'light' : 'dark'} theme
          </button>
        </p>
        <h1>
          {profile.name}: {profile.title}
        </h1>
        <p>{profile.tagline}</p>

        <section aria-labelledby="mirror-projects">
          <h2 id="mirror-projects">Projects</h2>
          {HOLO_CATEGORIES.map((category) => (
            <section key={category} aria-label={`${HOLO_LABELS[category]} projects`}>
              <h3>{HOLO_LABELS[category]}</h3>
              {projects[category].map((project) => (
                <article key={project.slug}>
                  <h4>{project.title}</h4>
                  <p>
                    {[project.genre, project.platform, project.year].filter(Boolean).join(' · ')}
                  </p>
                  <p>{project.summary}</p>
                  {project.highlights.length > 0 && (
                    <ul>
                      {project.highlights.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  )}
                  <p>Built with: {project.tags.join(', ')}</p>
                  <p>
                    {project.links.map((link) => (
                      <a key={link.url + link.label} href={link.url} {...external}>
                        {link.label}: {project.title}
                      </a>
                    ))}
                  </p>
                </article>
              ))}
            </section>
          ))}
        </section>

        <section aria-labelledby="mirror-experience">
          <h2 id="mirror-experience">Experience</h2>
          {experience.map((entry) => (
            <article key={entry.slug}>
              <h3>
                {entry.role} at {entry.company}
              </h3>
              <p>
                {entry.years} · {entry.location}
              </p>
              <p>{entry.summary}</p>
              <ul>
                {entry.highlights.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              {entry.link && (
                <a href={entry.link} {...external}>
                  About {entry.company}
                </a>
              )}
            </article>
          ))}
          <h3>Education, certifications and awards</h3>
          <ul>
            {wallOfFame
              .filter((item) => item.kind !== 'decor')
              .map((item, i) => (
                <li key={i}>
                  {FAME_KIND_LABELS[item.kind]}: {item.title}
                  {item.caption ? ` (${item.caption})` : ''}
                </li>
              ))}
          </ul>
        </section>

        <section aria-labelledby="mirror-about">
          <h2 id="mirror-about">About</h2>
          <p>{profile.bio}</p>
          <dl>
            {aboutChoices
              .filter((choice) => !choice.ends)
              .map((choice) => (
                <div key={choice.id}>
                  <dt>{choice.question}</dt>
                  <dd>{choice.answerPages.join(' ')}</dd>
                </div>
              ))}
          </dl>
          <h3>Skills</h3>
          <ul>
            {skillGroups.map(([group, skills]) => (
              <li key={group}>
                {group}: {skills.join(', ')}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="mirror-contact">
          <h2 id="mirror-contact">Contact</h2>
          <p>{profile.availability}</p>
          <ul>
            {contact.links.map((link) => (
              <li key={link.id}>
                <a href={link.url} {...(link.icon === 'email' ? {} : external)}>
                  {link.label}
                </a>
              </li>
            ))}
            {hasResume && (
              <li>
                <a href={RESUME_URL} {...external}>
                  Resume (PDF)
                </a>
              </li>
            )}
          </ul>
        </section>
      </main>
    </div>
  )
}

/** Announces where the visitor is, politely, whenever it changes. */
function LiveLocation() {
  const text = useNavStore(describeLocation)
  return (
    <p className="sr-only" aria-live="polite" aria-atomic="true">
      {text}
    </p>
  )
}
