import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import './App.css'

import Header     from './components/Header'
import StatsBar   from './components/StatsBar'
import PersonCard from './components/PersonCard'
import Modal      from './components/Modal'

import { FAMILY, findNode, countAll } from './data/familyData'
import { NW, NH, VG, buildPositions, buildLines } from './utils/layout'

export default function App() {
  const [lang,     setLang]     = useState('gu')
  const [expanded, setExpanded] = useState(new Set(['sankalchand']))
  const [selId,    setSelId]    = useState(null)
  const [query,    setQuery]    = useState('')
  const [tfm,      setTfm]      = useState({ x: 0, y: 30, scale: 0.65 })

  const drag      = useRef(null)
  const touch     = useRef(null)
  const container = useRef(null)

  // ── Layout ──────────────────────────────────────────────────────────────
  const pos = useMemo(() => {
    const p = {}
    buildPositions(FAMILY, 0, 50, expanded, p)
    return p
  }, [expanded])

  const lines = useMemo(() => {
    const ls = []
    buildLines(FAMILY, pos, expanded, ls)
    return ls
  }, [pos, expanded])

  const canvasW = useMemo(() =>
    Math.max(...Object.values(pos).map(p => p.x + NW + 60), 400), [pos])
  const canvasH = useMemo(() =>
    Math.max(...Object.values(pos).map(p => p.y + NH + 60), 300), [pos])

  const genDepths = useMemo(() =>
    [...new Set(Object.values(pos).map(p => p.depth))].sort((a, b) => a - b), [pos])

  const stats = useMemo(() => countAll(FAMILY), [])

  // ── Center on first load ────────────────────────────────────────────────
  useEffect(() => {
    if (!container.current) return
    const cw = container.current.clientWidth
    setTfm(t => ({ ...t, x: Math.max(20, (cw - canvasW * t.scale) / 2) }))
  }, [canvasW])

  // ── Pan & Zoom ───────────────────────────────────────────────────────────
  const onMouseDown = useCallback(e => {
    if (e.target.closest('[data-card]') || e.target.closest('[data-expbtn]')) return
    drag.current = { sx: e.clientX - tfm.x, sy: e.clientY - tfm.y }
  }, [tfm])

  const onMouseMove = useCallback(e => {
    if (!drag.current) return
    // Capture before async setTfm to avoid null read if mouseup fires first
    const { sx, sy } = drag.current
    setTfm(t => ({ ...t, x: e.clientX - sx, y: e.clientY - sy }))
  }, [])

  const onMouseUp = useCallback(() => { drag.current = null }, [])

  // Attach wheel listener directly with passive:false so preventDefault works
  useEffect(() => {
    const el = container.current
    if (!el) return
    const handler = e => {
      e.preventDefault()
      const d = e.deltaY > 0 ? -0.08 : 0.08
      setTfm(t => ({ ...t, scale: Math.min(Math.max(0.12, t.scale + d), 2.5) }))
    }
    el.addEventListener('wheel', handler, { passive: false })
    return () => el.removeEventListener('wheel', handler)
  }, [])

  const onTouchStart = useCallback(e => {
    if (e.touches.length === 1)
      touch.current = { sx: e.touches[0].clientX - tfm.x, sy: e.touches[0].clientY - tfm.y }
  }, [tfm])

  const onTouchMove = useCallback(e => {
    if (e.touches.length === 1 && touch.current) {
      e.preventDefault()
      const { sx, sy } = touch.current
      setTfm(t => ({ ...t, x: e.touches[0].clientX - sx, y: e.touches[0].clientY - sy }))
    }
  }, [])

  // ── Expand / Collapse ───────────────────────────────────────────────────
  const toggleExpand = useCallback(id => {
    setExpanded(prev => {
      const n = new Set(prev)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }, [])

  const expandAll = useCallback(() => {
    const ids = new Set()
    function col(n) { if (n.children?.length) { ids.add(n.id); n.children.forEach(col) } }
    col(FAMILY)
    setExpanded(ids)
  }, [])

  const collapseAll = useCallback(() => setExpanded(new Set()), [])

  // ── Zoom helpers ─────────────────────────────────────────────────────────
  const zoomIn  = () => setTfm(t => ({ ...t, scale: Math.min(t.scale + 0.12, 2.5) }))
  const zoomOut = () => setTfm(t => ({ ...t, scale: Math.max(t.scale - 0.12, 0.12) }))
  const reset   = () => {
    const cw = container.current?.clientWidth || 800
    setTfm({ x: Math.max(20, (cw - canvasW * 0.65) / 2), y: 30, scale: 0.65 })
  }

  // ── Language ─────────────────────────────────────────────────────────────
  const handleLang = l => {
    setLang(l)
    document.body.classList.toggle('english', l === 'en')
  }

  // ── Keyboard shortcuts ───────────────────────────────────────────────────
  useEffect(() => {
    const h = e => {
      if (e.key === 'Escape') setSelId(null)
      if ((e.key === '+' || e.key === '=') && !e.target.matches('input')) zoomIn()
      if (e.key === '-' && !e.target.matches('input')) zoomOut()
    }
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [])

  const selPerson = selId ? findNode(FAMILY, selId) : null
  const t = { gu: 'gu', en: 'en' }[lang]  // just for genLabel
  const genLabel = lang === 'gu' ? 'પેઢી' : 'Gen'

  return (
    <>
      <Header
        lang={lang}
        onLang={handleLang}
        query={query}
        onQuery={setQuery}
        onExpandAll={expandAll}
        onCollapseAll={collapseAll}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onReset={reset}
      />

      <StatsBar lang={lang} stats={stats} />

      {/* Tree canvas */}
      <div
        ref={container}
        className="tree-container"
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={() => { touch.current = null }}
      >
        <div
          className="tree-wrapper"
          style={{
            transform: `translate(${tfm.x}px, ${tfm.y}px) scale(${tfm.scale})`,
            width: canvasW,
            height: canvasH,
          }}
        >
          {/* Generation row labels */}
          {genDepths.map(d => (
            <div
              key={d}
              className="gen-badge"
              style={{ top: d * (NH + VG) + NH / 2 - 9 }}
            >
              {genLabel} {d + 1}
            </div>
          ))}

          {/* SVG connector lines */}
          <svg
            width={canvasW}
            height={canvasH}
            style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none', overflow: 'visible' }}
          >
            {lines.map(l => (
              <line
                key={l.k}
                x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
                stroke="#d4af37" strokeWidth="2" strokeLinecap="round"
              />
            ))}
          </svg>

          {/* Person cards */}
          {Object.entries(pos).map(([id, p]) => {
            const person = findNode(FAMILY, id)
            if (!person) return null
            return (
              <PersonCard
                key={id}
                person={person}
                pos={p}
                lang={lang}
                query={query}
                expanded={expanded}
                onToggle={toggleExpand}
                onSelect={setSelId}
              />
            )
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="legend">
        <h4>{lang === 'gu' ? 'સંકેત' : 'Legend'}</h4>
        <div className="legend-item"><div className="lc male" />{lang === 'gu' ? 'પુરુષ' : 'Male'}</div>
        <div className="legend-item"><div className="lc female" />{lang === 'gu' ? 'સ્ત્રી' : 'Female'}</div>
      </div>

      {/* Instructions */}
      <div className="instr">
        <h4>{lang === 'gu' ? 'સૂચનાઓ' : 'Instructions'}</h4>
        {(lang === 'gu'
          ? ['🖱️ ખેંચો: ઝાડ ખસેડો', '🔍 +/−: ઝૂમ', '👆 ક્લિક: વિગત', '⊕ : સંતાનો']
          : ['🖱️ Drag: Move tree', '🔍 +/−: Zoom', '👆 Click: Details', '⊕ : Children']
        ).map((s, i) => <p key={i}>{s}</p>)}
      </div>

      {selPerson && (
        <Modal person={selPerson} lang={lang} onClose={() => setSelId(null)} />
      )}
    </>
  )
}
