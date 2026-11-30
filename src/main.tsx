import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowUp,
  Award,
  BookOpen,
  Braces,
  ChevronDown,
  Code2,
  Command,
  Copy,
  Download,
  FileCode2,
  Folder,
  Github,
  GitBranch,
  GraduationCap,
  Layers3,
  Database,
  Network,
  Wrench,
  Boxes,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Minus,
  SquareTerminal,
  X,
} from 'lucide-react'
import { profile as p, sections } from './profile'
import Editor from './Editor'
import { EditField, LiveEdits, ObjectHandles } from './LiveEdits'
import { Modal, Palette, Terminal } from './Explorer'
import ProjectArt from './ProjectArt'
import './style.css'

const skillIcons: Record<string, typeof Code2> = {
  Development: Code2,
  Analytics: Database,
  'Systems & QA': Wrench,
  'Platforms & tools': Boxes,
  Networking: Network,
}

function downloadResume() {
  const blocks = [
    p.name,
    p.role,
    p.email,
    p.github,
    p.linkedin,
    'ABOUT',
    p.about,
    'PROJECTS',
    ...p.projects.map((x) => x.name + '\n' + x.description + ' ' + x.work),
    'SKILLS',
    ...Object.entries(p.skills).map(([k, v]) => k + ' — ' + v.join(', ')),
    'EDUCATION',
    ...p.education.map((x) => x.join(' · ')),
    'TRAINING & CREDENTIALS',
    ...p.credentials.map((x) => x.slice(0, 3).join(' · ')),
  ]
  const url = URL.createObjectURL(
    new Blob([blocks.join('\n\n')], { type: 'text/plain;charset=utf-8' })
  )
  const a = document.createElement('a')
  a.href = url
  a.download = 'Bernard-Vince-Uri-Resume.txt'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function Mark() {
  return (
    <span className="mark" aria-hidden="true">
      <SquareTerminal size={22} strokeWidth={2.2} />
    </span>
  )
}
function Social() {
  return (
    <div className="social">
      <a href={p.github}>
        <Github size={16} /> <EditField text="GitHub" />
      </a>
      <a href={p.linkedin}>
        <Linkedin size={16} /> <EditField text="LinkedIn" />
      </a>
    </div>
  )
}
function App() {
  const menuButton = useRef<HTMLButtonElement>(null)
  const [active, setActive] = useState('overview'),
    [menu, setMenu] = useState(false),
    [dialog, setDialog] = useState(''),
    [selected, setSelected] = useState(0),
    [filter, setFilter] = useState('All'),
    [copy, setCopy] = useState('Copy email')
  const [motion, setMotion] = useState(
    () => !matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  useEffect(() => {
    if (menu)
      document.querySelector<HTMLAnchorElement>('#primary-nav a')?.focus()
  }, [menu])
  const [replay, setReplay] = useState(0)
  const [boot, setBoot] = useState(false)
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setMotion(!m.matches)
    m.addEventListener('change', change)
    return () => m.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.motion = motion ? 'on' : 'off'
  }, [motion])
  useEffect(() => {
    try {
      if (
        !sessionStorage.getItem('workspace-open') &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        sessionStorage.setItem('workspace-open', '1')
        setBoot(true)
        const id = setTimeout(() => setBoot(false), 1450)
        return () => clearTimeout(id)
      }
    } catch {
      /* Storage can be disabled. */
    }
  }, [])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setMenu(false)
        setDialog((v) => (v === 'palette' ? '' : 'palette'))
      }
      if (
        e.key === 'Escape' &&
        menuButton.current?.getAttribute('aria-expanded') === 'true'
      ) {
        setMenu(false)
        menuButton.current.focus()
      }
    }
    function check() {
      let section = 'overview'
      for (const s of sections) {
        const id = s.toLowerCase()
        if (
          (document.getElementById(id)?.getBoundingClientRect().top ??
            Infinity) <
          innerHeight * 0.4
        )
          section = id
      }
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 3)
        section = 'contact'
      setActive(section)
    }
    window.addEventListener('keydown', key)
    window.addEventListener('scroll', check, { passive: true })
    // The browser can resolve the fragment before React has mounted the sections.
    const initialSection = document.getElementById(location.hash.slice(1))
    if (initialSection?.matches('main section')) {
      initialSection.scrollIntoView({ behavior: 'instant' })
    }
    check()
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('entered')
          observer.unobserve(e.target)
        }
      })
    })
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('scroll', check)
      observer.disconnect()
    }
  }, [])
  function go(id: string) {
    setMenu(false)
    setDialog('')
    requestAnimationFrame(() => {
      location.hash = id
      document.getElementById(id)?.scrollIntoView()
    })
  }
  function project(i: number) {
    setSelected(i)
    setDialog('project')
  }
  async function copyMail() {
    try {
      await navigator.clipboard.writeText(p.email)
      setCopy('Copied')
    } catch {
      setCopy('Select the email address to copy')
    }
  }
  const current = p.projects[selected]
  return (
    <>
      <a className="skip" href="#projects">
        Skip to projects
      </a>
      <header data-section={active}>
        <div className="rail navigation">
          <a className="brand" href="#overview" onClick={() => setMenu(false)}>
            <Mark /> vince
            <span>
              <EditField text=".dev" />
            </span>
          </a>
          <nav
            id="primary-nav"
            aria-label="Primary navigation"
            className={menu ? 'opened' : ''}
          >
            {sections.map((s) => (
              <a
                key={s}
                href={'#' + s.toLowerCase()}
                aria-current={
                  active === s.toLowerCase() ? 'location' : undefined
                }
                onClick={() => setMenu(false)}
              >
                <EditField text={s} />
              </a>
            ))}
          </nav>
          <div className="nav-actions">
            <button
              className="command-trigger"
              aria-label="Open command palette"
              onClick={() => {
                setMenu(false)
                setDialog('palette')
              }}
            >
              <Command size={15} />
              <span>K</span>
            </button>
            <button
              ref={menuButton}
              aria-controls="primary-nav"
              className="mobile-toggle"
              aria-expanded={menu}
              aria-label="Toggle navigation"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <section id="overview" className="hero">
          <div className="hero-grid" />
          <div className="rail hero-layout">
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="portrait-slot" data-edit-object="paste">
                  <img
                    className="profile-portrait"
                    src="./portrait.jpg"
                    alt={p.name}
                    width={84}
                    height={84}
                  />
                  <ObjectHandles />
                </span>{' '}
                <EditField text="Developer portfolio" />
              </div>
              <h1>
                <EditField text={p.name} />
              </h1>
              <div className="role">
                <EditField text={p.role} draft="IT student" />
              </div>
              <p>
                <EditField text={p.intro} draft="I build applications." />
              </p>
              <div className="actions">
                <a className="button primary" href="#projects">
                  <Folder size={17} /> <EditField text="View projects" />
                </a>
                <a className="button" href="#contact">
                  <Mail size={17} /> <EditField text="Contact me" />
                </a>
              </div>
              <Social />
            </div>
            <Editor
              motion={motion && active === 'overview'}
              onReplay={() => setReplay((n) => n + 1)}
              openTerminal={() => setDialog('terminal')}
            />
          </div>
          <div className="rail hero-foot">
            <span>
              <MapPin size={14} />
              <EditField text={p.location} />
            </span>
            <span>
              <GitBranch size={14} /> <EditField text="portfolio / main" />
            </span>
          </div>
        </section>
        <div className="rail">
          <section id="projects" className="section">
            <div className="eyebrow">
              <Folder size={15} /> <EditField text="Projects" />
            </div>
            <h2>
              <EditField text="Selected work" />
              <span className="accent">.</span>
            </h2>
            <div className="project-grid">
              {p.projects.map((x, i) => (
                <article key={x.name} className="project reveal">
                  <div className="art" data-edit-object="paste">
                    <ObjectHandles />
                    {i === 0 ? (
                      <ProjectArt />
                    ) : (
                      <div
                        className="book-art"
                        role="img"
                        aria-label="Illustration of the EduShare resource catalog"
                      >
                        <div className="catalog">
                          <div className="spine" />
                          <BookOpen size={34} />
                          <strong>
                            <EditField text="EduShare" />
                          </strong>
                          <span>
                            <EditField text="Resource catalog" />
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="project-body">
                    <div className="eyebrow subdued">
                      <EditField text={x.kind} />
                    </div>
                    <h3>
                      <EditField text={x.name} />
                    </h3>
                    <p>
                      <EditField
                        text={x.description}
                        draft={
                          x.description.split(' ').slice(0, 5).join(' ') + '…'
                        }
                      />
                    </p>
                    <div className="tags">
                      {x.tools.map((s) => (
                        <span key={s}>
                          <EditField text={s} />
                        </span>
                      ))}
                    </div>
                    <button className="text-btn" onClick={() => project(i)}>
                      <EditField text="Explore project" />{' '}
                      <ChevronDown size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
          <section className="section split" id="about">
            <div>
              <div className="eyebrow">
                <FileCode2 size={15} /> <EditField text="README.md" />
              </div>
              <h2>
                <EditField text="About me" />
                <span className="accent">.</span>
              </h2>
            </div>
            <div className="prose" data-edit-object="resize">
              <ObjectHandles />
              <p>
                <EditField text={p.about} />
              </p>
              <button className="text-btn" onClick={downloadResume}>
                <Download size={16} />{' '}
                <EditField text="Download résumé (.txt)" />
              </button>
            </div>
          </section>
          <section className="section" id="skills">
            <div className="eyebrow">
              <Braces size={15} /> <EditField text="Skills" />
            </div>
            <h2>
              <EditField text="Technical toolkit" draft="Toolkit" />
              <span className="accent">.</span>
            </h2>
            <div className="filters">
              {['All', ...Object.keys(p.skills)].map((s) => (
                <button
                  aria-pressed={filter === s}
                  key={s}
                  onClick={() => setFilter(s)}
                >
                  <EditField text={s} />
                </button>
              ))}
            </div>
            <div className="skill-list">
              {Object.entries(p.skills)
                .filter(([s]) => filter === 'All' || s === filter)
                .map(([s, items]) => {
                  const Icon = skillIcons[s] || Braces
                  return (
                    <div key={s}>
                      <Icon
                        className="skill-icon"
                        size={21}
                        aria-hidden="true"
                      />
                      <h3>
                        <EditField text={s} />
                      </h3>
                      <p>
                        <EditField text={items.join('  ·  ')} />
                      </p>
                    </div>
                  )
                })}
            </div>
          </section>
          <section className="section split" id="education">
            <div>
              <div className="eyebrow">
                <GraduationCap size={16} /> <EditField text="Education" />
              </div>
              <h2>
                <EditField text="Academic path" />
                <span className="accent">.</span>
              </h2>
            </div>
            <div className="timeline">
              {p.education.map(([date, name, details]) => (
                <article key={name} className="reveal">
                  <small>
                    <EditField text={date} />
                  </small>
                  <h3>
                    <EditField text={name} />
                  </h3>
                  <p>
                    <EditField text={details} />
                  </p>
                </article>
              ))}
            </div>
          </section>
          <section id="credentials" className="section">
            <div className="eyebrow">
              <Award size={15} /> <EditField text="Credentials" />
            </div>
            <h2>
              <EditField text="Training & recognition" />
              <span className="accent">.</span>
            </h2>
            <div className="credentials">
              {p.credentials.map(([date, title, kind, desc, url]) => (
                <details key={title}>
                  <summary>
                    <small>
                      <EditField text={date} />
                    </small>
                    <strong>
                      <EditField text={title} />
                    </strong>
                    <ChevronDown size={18} />
                  </summary>
                  <div>
                    <b>
                      <EditField text={kind} />
                    </b>
                    <p>
                      <EditField text={desc} />
                    </p>
                    {url && (
                      <a href={url}>
                        <EditField text="View CodeChum certificate" />
                      </a>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </section>
          <section className="section split contact" id="contact">
            <div>
              <div className="eyebrow">
                <Mail size={15} /> <EditField text="Contact" />
              </div>
              <h2>
                <EditField text="Get in touch" />
                <span className="accent">.</span>
              </h2>
            </div>
            <div>
              <a className="email" href={'mailto:' + p.email}>
                <EditField text={p.email} />
              </a>
              <div className="actions">
                <a className="button primary" href={'mailto:' + p.email}>
                  <Mail size={16} /> <EditField text="Email me" />
                </a>
                <button className="button" onClick={copyMail}>
                  <Copy size={15} />
                  <span aria-live="polite">{copy}</span>
                </button>
              </div>
              <Social />
            </div>
          </section>
        </div>
      </main>
      <footer>
        <div className="rail footer">
          <span>
            <EditField text={`© ${new Date().getFullYear()} ${p.name}`} />
          </span>
          <button onClick={() => setDialog('terminal')}>
            <SquareTerminal size={16} /> <EditField text="Terminal" />
          </button>
          <a href="#overview">
            <ArrowUp size={15} /> <EditField text="Back to top" />
          </a>
        </div>
      </footer>
      <LiveEdits enabled={motion && !dialog && !menu} replay={replay} section={active} />
      {boot && motion && (
        <button className="boot" onClick={() => setBoot(false)}>
          <SquareTerminal size={15} /> Opening workspace <Minus size={12} />{' '}
          Skip
        </button>
      )}
      {dialog && (
        <Modal
          key={dialog}
          title={
            dialog === 'palette'
              ? 'Command palette'
              : dialog === 'terminal'
              ? 'Workspace terminal'
              : current.name
          }
          close={() => setDialog('')}
        >
          {dialog === 'palette' ? (
            <Palette
              go={go}
              project={project}
              terminal={() => setDialog('terminal')}
              motion={motion}
              toggle={() => {
                setMotion(!motion)
                setDialog('')
              }}
              resume={downloadResume}
            />
          ) : dialog === 'terminal' ? (
            <Terminal resume={downloadResume} />
          ) : (
            <div className="detail">
              <LiveEdits enabled={motion} replay={0} inDialog />
              <div className="eyebrow">
                <Layers3 size={16} />
                <EditField text={current.kind} />
              </div>
              <p>
                <EditField text={current.detail} />
              </p>
              <h3>
                <EditField text="My contribution" />
              </h3>
              <p>
                <EditField text={current.work} />
              </p>
              <div className="tags">
                {current.tools.map((t) => (
                  <span key={t}>
                    <Code2 size={13} /> <EditField text={t} />
                  </span>
                ))}
              </div>
            </div>
          )}
        </Modal>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
