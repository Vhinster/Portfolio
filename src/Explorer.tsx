import { useEffect, useRef, useState } from 'react'
import { ChevronRight, Search, X, Terminal as TerminalIcon } from 'lucide-react'
import { profile as p, sections } from './profile'

export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    el.querySelector<HTMLInputElement>('input')?.focus()
    const last = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = last
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialog-inner">
        <div className="dialog-head">
          <strong>{title}</strong>
          <button onClick={close} aria-label="Close dialog">
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Palette({
  go,
  project,
  terminal,
  toggle,
  motion,
  resume,
}: {
  go: (id: string) => void
  project: (i: number) => void
  terminal: () => void
  toggle: () => void
  motion: boolean
  resume: () => void
}) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const actions = [
    ...sections.map((s) => [s, () => go(s.toLowerCase())] as const),
    ...p.projects.map((x, i) => [x.name, () => project(i)] as const),
    ['Open terminal', terminal],
    ['Download résumé', resume],
    ['GitHub', () => window.open(p.github, '_blank', 'noopener')],
    ['LinkedIn', () => window.open(p.linkedin, '_blank', 'noopener')],
    [motion ? 'Reduce motion' : 'Enable motion', toggle],
  ] as [string, () => void][]
  const matches = actions.filter(([s]) =>
    s.toLowerCase().includes(query.toLowerCase())
  )
  return (
    <>
      <label className="command-input">
        <Search size={18} />
        <input
          autoFocus
          placeholder="Find a section or action…"
          aria-label="Find a command"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              const next =
                (active + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) %
                Math.max(1, matches.length)
              setActive(next)
              document
                .getElementById('cmd-' + next)
                ?.scrollIntoView({ block: 'nearest' })
            }
            if (e.key === 'Enter') {
              e.preventDefault()
              matches[active]?.[1]()
            }
          }}
        />
      </label>
      <div className="results">
        {matches.map(([s, fn], i) => (
          <button
            id={'cmd-' + i}
            className={active === i ? 'selected' : ''}
            onClick={fn}
            key={s}
          >
            {s}
            <ChevronRight size={15} />
          </button>
        ))}
        {!matches.length && <p>No matching commands.</p>}
      </div>
    </>
  )
}
export function Terminal({ resume }: { resume: () => void }) {
  const replies: Record<string, string> = {
    help: 'help · whoami · about · skills · projects · education · experience · contact · resume · clear',
    whoami: p.name + ' — ' + p.role,
    about: p.about,
    skills: Object.entries(p.skills)
      .map(([k, v]) => k + ' — ' + v.join(', '))
      .join('\n'),
    projects: p.projects.map((x) => x.name + ' — ' + x.description).join('\n'),
    education: p.education.map((x) => x.join(' · ')).join('\n'),
    experience: p.projects.map((x) => x.name + ' — ' + x.work).join('\n'),
    contact: [p.email, p.github, p.linkedin].join('\n'),
    resume: 'Downloading the public résumé summary.',
    clear: '',
  }
  const [history, setHistory] = useState<string[]>([]),
    [pos, setPos] = useState(0),
    [input, setInput] = useState(''),
    [out, setOut] = useState<string[]>([])
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [out])
  function submit() {
    const cmd = input.trim().toLowerCase()
    if (!cmd) return
    setHistory([...history, input])
    setPos(history.length + 1)
    setInput('')
    if (cmd === 'clear') {
      setOut([])
      return
    }
    if (cmd === 'resume') resume()
    setOut([
      ...out,
      '$ ' + input,
      Object.hasOwn(replies, cmd)
        ? replies[cmd]
        : 'Unknown command. Type help for the command list.',
    ])
  }
  return (
    <>
      <div className="terminal-log" role="log">
        <p>{replies.help}</p>
        {out.map((s, i) => (
          <pre key={i}>{s}</pre>
        ))}
        <div ref={end} />
      </div>
      <form
        className="command-input"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <TerminalIcon size={17} />
        <input
          aria-label="Terminal command"
          autoFocus
          value={input}
          placeholder="Type a command"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              e.preventDefault()
              const i = Math.max(
                0,
                Math.min(history.length, pos + (e.key === 'ArrowUp' ? -1 : 1))
              )
              setPos(i)
              setInput(history[i] || '')
            }
            if (e.key === 'Tab' && input) {
              const match = Object.keys(replies).filter((s) =>
                s.startsWith(input.toLowerCase())
              )
              if (match.length === 1 && input !== match[0]) {
                e.preventDefault()
                setInput(match[0])
              }
            }
          }}
        />
        <button type="submit">Run</button>
      </form>
    </>
  )
}
