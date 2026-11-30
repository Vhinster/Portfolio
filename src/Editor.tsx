import { useEffect, useState } from 'react'
import {
  Check,
  Code2,
  FileCode2,
  GitBranch,
  Play,
  RotateCcw,
} from 'lucide-react'
import { ObjectHandles } from './LiveEdits'
import { profile as p } from './profile'

const lines = [
  '// A little about me',
  'export const developer = {',
  '  name: "' + p.name + '",',
  '  location: "' + p.location + '",',
  '  focus: "' + p.focus + '",',
  '  stack: ["React", "TypeScript",',
  '          "Firebase", "SQL"],',
  '  building: "' + p.projects[0].name + '"',
  '};',
]
const source = lines.join('\n')
function syntax(line: string) {
  if (line.startsWith('//')) return <i>{line}</i>
  return line
    .split(/("[^"]*"?|\bexport\b|\bconst\b|\bdeveloper\b)/g)
    .map((s, i) => (
      <span
        key={i}
        className={
          s.startsWith('"')
            ? 'str'
            : s === 'export' || s === 'const'
            ? 'kw'
            : s === 'developer'
            ? 'var'
            : ''
        }
      >
        {s}
      </span>
    ))
}
export default function Editor({
  motion,
  openTerminal,
  onReplay,
}: {
  motion: boolean
  onReplay: () => void
  openTerminal: () => void
}) {
  const [length, setLength] = useState(source.length)
  const [run, setRun] = useState(0)
  useEffect(() => {
    if (!motion) {
      setLength(source.length)
      return
    }
    let n = 0,
      corrected = false,
      timer: number
    setLength(0)
    function type() {
      if (n === source.indexOf('focus') + 3 && !corrected) {
        corrected = true
        n -= 2
      } else n++
      setLength(n)
      if (n < source.length)
        timer = window.setTimeout(
          type,
          source[n - 1] === '\n' ? 85 : 7 + Math.random() * 11
        )
    }
    timer = window.setTimeout(type, 230)
    return () => clearTimeout(timer)
  }, [motion, run])
  const visible = source.slice(0, length).split('\n')
  const ready = length === source.length
  return (
    <div className="editor-wrap" data-edit-object="resize">
      <ObjectHandles />
      <div className="editor">
        <div className="editor-bar">
          <span className="dots" aria-hidden="true">
            <b />
            <b />
            <b />
          </span>
          <span>workspace / profile</span>
          <Code2 size={15} />
        </div>
        <div className="editor-tabs">
          <span>
            <FileCode2 size={15} /> profile.ts
          </span>
          <button
            title="Replay typing animation"
            aria-label="Replay typing animation"
            disabled={!motion}
            onClick={() => {
              setRun(run + 1)
              onReplay()
            }}
          >
            <RotateCcw size={14} /> Replay edits
          </button>
        </div>
        <div className="code" aria-label="Animated code version of the profile">
          <div aria-hidden="true">
            {lines.map((_, i) => (
              <div className="line" key={i}>
                <small>{i + 1}</small>
                <code>
                  {syntax(visible[i] || '')}
                  {i === visible.length - 1 && !ready && (
                    <b className="caret" />
                  )}
                </code>
              </div>
            ))}
          </div>
          {!ready &&
            length > source.indexOf('stack') &&
            length < source.indexOf('TypeScript') && (
              <span className="suggest">↳ React</span>
            )}
        </div>
        <div className="editor-status">
          <span>
            <GitBranch size={13} /> main
          </span>
          <span>
            {ready ? <Check size={13} /> : <Code2 size={13} />}{' '}
            {ready ? 'Compiled' : 'Editing'}
          </span>
          <button onClick={openTerminal}>
            <Play size={12} /> Terminal
          </button>
        </div>
      </div>
    </div>
  )
}
