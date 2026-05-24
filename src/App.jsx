import { useState, useEffect, useRef, useCallback } from 'react'

const PRIOS = {
  high: { color: '#ff5f7e', label: '!!', bg: 'rgba(255,95,126,0.15)'  },
  med:  { color: '#ffbd2e', label: '~',  bg: 'rgba(255,189,46,0.12)'  },
  low:  { color: '#34d399', label: '?',  bg: 'rgba(52,211,153,0.12)'  },
}

const ipc = window.electron || null

function TaskItem({ task, onToggle, onDelete }) {
  const [hovered, setHovered] = useState(false)
  const p = PRIOS[task.priority]
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '7px 10px', borderRadius: 10, marginBottom: 2,
        background: hovered ? 'rgba(255,255,255,0.04)' : 'transparent',
        borderLeft: `2.5px solid ${task.done ? 'rgba(255,255,255,0.07)' : p.color}`,
        transition: 'background 0.15s',
      }}
    >
      <button onClick={() => onToggle(task.id)} style={{
        width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
        border: `2px solid ${task.done ? 'rgba(255,255,255,0.15)' : p.color}`,
        background: task.done ? 'rgba(255,255,255,0.08)' : 'transparent',
        cursor: 'pointer', padding: 0, transition: 'all 0.15s',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {task.done && (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M2 5l2.5 2.5L8 3" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>

      <span style={{
        flex: 1, fontSize: 12.5, fontWeight: 500, lineHeight: 1.4,
        wordBreak: 'break-word',
        color: task.done ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.88)',
        textDecoration: task.done ? 'line-through' : 'none',
        transition: 'all 0.2s',
      }}>{task.text}</span>

      {hovered && (
        <button onClick={() => onDelete(task.id)} style={{
          background: 'transparent', border: 'none', cursor: 'pointer',
          color: 'rgba(255,95,126,0.55)', fontSize: 16, padding: '0 2px',
          lineHeight: 1, flexShrink: 0,
        }}>×</button>
      )}
    </div>
  )
}

export default function App() {
  const [tasks,    setTasks]    = useState([])
  const [input,    setInput]    = useState('')
  const [prio,     setPrio]     = useState('med')
  const [opacity,  setOpacity]  = useState(100)
  const [pinned,   setPinned]   = useState(true)
  const [filter,   setFilter]   = useState('all')
  const inputRef = useRef(null)
  const dragRef  = useRef(null)

  // Load tasks
  useEffect(() => {
    if (ipc) {
      ipc.loadTasks().then(t => setTasks(t || []))
    } else {
      try { setTasks(JSON.parse(localStorage.getItem('bultis_tasks') || '[]')) } catch {}
    }
  }, [])

  const save = useCallback((updated) => {
    setTasks(updated)
    if (ipc) ipc.saveTasks(updated)
    else { try { localStorage.setItem('bultis_tasks', JSON.stringify(updated)) } catch {} }
  }, [])

  const addTask = () => {
    let text = input.trim(), p = prio
    if (!text) return
    if (text.startsWith('!!')) { p = 'high'; text = text.slice(2).trim() }
    else if (text.startsWith('?')) { p = 'low'; text = text.slice(1).trim() }
    save([...tasks, { id: Date.now(), text, done: false, priority: p }])
    setInput('')
    inputRef.current?.focus()
  }

  const toggleTask = (id) => save(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t))
  const deleteTask = (id) => save(tasks.filter(t => t.id !== id))
  const clearDone  = ()   => save(tasks.filter(t => !t.done))

  const handleOpacity = (v) => {
    setOpacity(v)
  }

  const handlePin = () => {
    const next = !pinned
    setPinned(next)
    if (ipc) ipc.setAlwaysTop(next)
  }

  // Title bar drag
  const onDragMouseDown = (e) => {
    if (e.button !== 0) return
    dragRef.current = { startX: e.screenX, startY: e.screenY }
    if (ipc) ipc.dragStart({ mouseX: e.screenX, mouseY: e.screenY })
    const onMove = (ev) => { if (ipc) ipc.dragMove({ mouseX: ev.screenX, mouseY: ev.screenY }) }
    const onUp   = ()   => { if (ipc) ipc.dragEnd(); window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const total    = tasks.length
  const doneCount = tasks.filter(t => t.done).length
  const pct      = total ? Math.round(doneCount / total * 100) : 0

  const filtered = [...tasks]
    .filter(t => filter === 'all' ? true : filter === 'active' ? !t.done : t.done)
    .sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1
      return { high: 0, med: 1, low: 2 }[a.priority] - { high: 0, med: 1, low: 2 }[b.priority]
    })

  const S = {
    app: {
      width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column',
      background: 'rgba(18,17,35,0.97)', borderRadius: 18,
      border: '1.5px solid rgba(255,255,255,0.09)',
      fontFamily: "'Nunito','Segoe UI',sans-serif",
      overflow: 'hidden', color: '#e8d5ff',
      opacity: opacity / 100,
    },
  }

  return (
    <div style={S.app}>

      {/* ── Title bar ── */}
      <div
        onMouseDown={onDragMouseDown}
        style={{
          padding: '12px 12px 8px', cursor: 'grab',
          background: 'rgba(255,255,255,0.02)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          flexShrink: 0, userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          {/* Window buttons */}
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', paddingTop: 2 }}
            onMouseDown={e => e.stopPropagation()}>
            <button onClick={() => ipc ? ipc.close() : window.close()} style={{
              width: 13, height: 13, borderRadius: '50%', border: 'none',
              background: '#ff5f57', cursor: 'pointer', padding: 0,
            }}/>
            <button onClick={() => ipc && ipc.minimize()} style={{
              width: 13, height: 13, borderRadius: '50%', border: 'none',
              background: '#ffbd2e', cursor: 'pointer', padding: 0,
            }}/>
          </div>

          {/* Title */}
          <div style={{ textAlign: 'center', flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#e8d5ff', letterSpacing: 0.5 }}>
              Bulti's ToDo
            </div>
            <div style={{ fontSize: 8, color: 'rgba(255,255,255,0.2)', letterSpacing: 2.5, marginTop: 1 }}>
              TASK MANAGER
            </div>
          </div>

          {/* Progress pill */}
          <div style={{
            background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.35)',
            borderRadius: 20, padding: '2px 9px', fontSize: 10, fontWeight: 700, color: '#c4b5f4',
            whiteSpace: 'nowrap',
          }}>
            {doneCount}/{total} · {pct}%
          </div>
        </div>

        {/* Progress bar */}
        <div style={{
          marginTop: 10, height: 3, borderRadius: 10,
          background: 'rgba(255,255,255,0.07)', overflow: 'hidden',
        }}>
          <div style={{
            height: '100%', borderRadius: 10,
            background: 'linear-gradient(90deg,#7c3aed,#a855f7)',
            width: `${pct}%`, transition: 'width 0.4s ease',
          }}/>
        </div>
      </div>

      {/* ── Controls ── */}
      <div style={{
        padding: '8px 12px', background: 'rgba(0,0,0,0.2)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', flexDirection: 'column', gap: 7, flexShrink: 0,
      }}>
        {/* Opacity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.28)', letterSpacing: 1.5, fontWeight: 700, minWidth: 52 }}>OPACITY</span>
          <input type="range" min="15" max="100" step="5" value={opacity}
            onChange={e => handleOpacity(Number(e.target.value))}
            style={{ flex: 1, height: 3 }}/>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', minWidth: 30, textAlign: 'right' }}>
            {opacity}%
          </span>
        </div>

        {/* Always on top */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.28)', letterSpacing: 1.5, fontWeight: 700 }}>ALWAYS ON TOP</span>
          <button onClick={handlePin} style={{
            padding: '3px 12px', borderRadius: 20, fontSize: 10, fontWeight: 700,
            cursor: 'pointer', border: 'none', fontFamily: 'inherit', letterSpacing: 0.5,
            background: pinned ? '#7c3aed' : 'rgba(255,255,255,0.07)',
            color: pinned ? '#f0e6ff' : 'rgba(255,255,255,0.35)',
            transition: 'all 0.2s',
          }}>
            {pinned ? '● ON' : '○ OFF'}
          </button>
        </div>
      </div>

      {/* ── Input ── */}
      <div style={{
        padding: '8px 10px', borderBottom: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', gap: 6, alignItems: 'center',
        background: 'rgba(0,0,0,0.1)', flexShrink: 0,
      }}>
        {/* Priority buttons */}
        <div style={{ display: 'flex', gap: 3 }}>
          {Object.entries(PRIOS).map(([k, v]) => (
            <button key={k} onClick={() => setPrio(k)} title={k} style={{
              width: 22, height: 22, borderRadius: 6, border: 'none', cursor: 'pointer',
              fontSize: 11, fontWeight: 800, fontFamily: 'inherit', transition: 'all 0.15s',
              background: prio === k ? v.bg : 'rgba(255,255,255,0.05)',
              color: prio === k ? v.color : 'rgba(255,255,255,0.2)',
            }}>{v.label}</button>
          ))}
        </div>

        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
          placeholder="Add a task…"
          style={{
            flex: 1, background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.09)', borderRadius: 9,
            padding: '6px 10px', color: 'rgba(255,255,255,0.88)',
            fontSize: 12, outline: 'none', fontFamily: 'inherit',
          }}
          onFocus={e => e.target.style.borderColor = 'rgba(124,58,237,0.6)'}
          onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'}
        />

        <button onClick={addTask} style={{
          width: 30, height: 30, borderRadius: 9, border: 'none',
          background: '#7c3aed', color: '#fff', fontSize: 20,
          cursor: 'pointer', display: 'flex', alignItems: 'center',
          justifyContent: 'center', flexShrink: 0, fontFamily: 'inherit',
        }}
          onMouseEnter={e => e.currentTarget.style.background = '#9d5cf6'}
          onMouseLeave={e => e.currentTarget.style.background = '#7c3aed'}
        >+</button>
      </div>

      {/* ── Filters ── */}
      <div style={{
        display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.05)',
        background: 'rgba(0,0,0,0.15)', flexShrink: 0,
      }}>
        {['all','active','done'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            flex: 1, padding: '6px 0', border: 'none', cursor: 'pointer',
            fontSize: 10, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase',
            background: 'transparent', fontFamily: 'inherit', transition: 'all 0.15s',
            color: filter === f ? '#c4b5f4' : 'rgba(255,255,255,0.2)',
            borderBottom: `2px solid ${filter === f ? '#7c3aed' : 'transparent'}`,
          }}>{f}</button>
        ))}
      </div>

      {/* ── Task list ── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 6px 4px' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px 16px', color: 'rgba(255,255,255,0.15)', fontSize: 12, fontStyle: 'italic' }}>
            {filter === 'done' ? 'Nothing completed yet' : 'No tasks · add one above'}
          </div>
        ) : filtered.map(task => (
          <TaskItem key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask}/>
        ))}
      </div>

      {/* ── Footer ── */}
      <div style={{
        padding: '6px 12px 10px', borderTop: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'rgba(0,0,0,0.2)', flexShrink: 0,
      }}>
        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.2)', letterSpacing: 0.5 }}>
          {total - doneCount} remaining
        </span>
        {doneCount > 0 && (
          <button onClick={clearDone} style={{
            background: 'transparent', border: 'none', cursor: 'pointer',
            fontSize: 10, color: 'rgba(255,95,126,0.45)', fontFamily: 'inherit', padding: 0,
          }}
            onMouseEnter={e => e.target.style.color = '#ff5f7e'}
            onMouseLeave={e => e.target.style.color = 'rgba(255,95,126,0.45)'}
          >Clear done</button>
        )}
      </div>
    </div>
  )
}
