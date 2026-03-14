import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import './App.css'

import Header         from './components/Header'
import StatsBar       from './components/StatsBar'
import PersonCard     from './components/PersonCard'
import Modal          from './components/Modal'
import DownloadButton from './components/DownloadButton'

import { findNode, countAll, getSubtreeIds, getBranchHeads, findAncestorIds } from './data/familyData'
import { loadData, saveData, resetData, exportJSON, importJSON } from './data/persistence'
import { NW, NH, VG, buildPositions, buildLines } from './utils/layout'

function applyUpdate(node, id, patch) {
  if (node.id === id) return { ...node, ...patch }
  if (!node.children) return node
  return { ...node, children: node.children.map(c => applyUpdate(c, id, patch)) }
}

export default function App() {
  const [lang,       setLang]       = useState('gu')
  const [expanded,   setExpanded]   = useState(new Set(['sankalchand']))
  const [selId,      setSelId]      = useState(null)
  const [editMode,   setEditMode]   = useState(false)
  const [query,      setQuery]      = useState('')
  const [tfm,        setTfm]        = useState({ x: 0, y: 30, scale: 0.65 })
  const [dlLoading,  setDlLoading]  = useState(false)
  const [familyData, setFamilyData] = useState(() => loadData())

  // Auto-save to localStorage whenever tree data changes
  useEffect(() => { saveData(familyData) }, [familyData])

  const updatePerson = useCallback((id, patch) => {
    setFamilyData(prev => applyUpdate(prev, id, patch))
  }, [])

  const handleReset = useCallback(() => {
    if (!window.confirm(lang === 'gu'
      ? 'બધા ફેરફારો રદ કરીને મૂળ ડેટા પુનઃસ્થાપિત કરવો?'
      : 'Reset all edits and restore original data?')) return
    resetData()
    setFamilyData(loadData())
  }, [lang])

  const handleExport = useCallback(() => exportJSON(familyData), [familyData])

  const handleImport = useCallback(async () => {
    try {
      const data = await importJSON()
      saveData(data)
      setFamilyData(data)
    } catch (e) {
      alert(e.message)
    }
  }, [])

  const openForEdit = useCallback(id => {
    setSelId(id)
    setEditMode(true)
  }, [])

  const closeModal = useCallback(() => {
    setSelId(null)
    setEditMode(false)
  }, [])

  const drag       = useRef(null)
  const touch      = useRef(null)
  const container  = useRef(null)
  const wrapperRef = useRef(null)

  // ── Layout ──────────────────────────────────────────────────────────────
  const pos = useMemo(() => {
    const p = {}
    buildPositions(familyData, 0, 50, expanded, p)
    return p
  }, [expanded, familyData])

  const lines = useMemo(() => {
    const ls = []
    buildLines(familyData, pos, expanded, ls)
    return ls
  }, [pos, expanded, familyData])

  const canvasW = useMemo(() =>
    Math.max(...Object.values(pos).map(p => p.x + NW + 60), 400), [pos])
  const canvasH = useMemo(() =>
    Math.max(...Object.values(pos).map(p => p.y + NH + 60), 300), [pos])

  const genDepths = useMemo(() =>
    [...new Set(Object.values(pos).map(p => p.depth))].sort((a, b) => a - b), [pos])

  const stats = useMemo(() => countAll(familyData), [familyData])

  // Branch heads for download dropdown (people with children, depth ≤ 3)
  const branchHeads = useMemo(() => getBranchHeads(3), [])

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
    const { sx, sy } = drag.current
    setTfm(t => ({ ...t, x: e.clientX - sx, y: e.clientY - sy }))
  }, [])

  const onMouseUp = useCallback(() => { drag.current = null }, [])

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
    col(familyData)
    setExpanded(ids)
  }, [familyData])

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
      if (e.key === 'Escape') closeModal()
      if ((e.key === '+' || e.key === '=') && !e.target.matches('input')) zoomIn()
      if (e.key === '-' && !e.target.matches('input')) zoomOut()
    }
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [closeModal])

  // ── Search: auto-expand ancestors and pan to first match ─────────────────
  useEffect(() => {
    if (query.length < 2) return

    const q = query.toLowerCase()
    const matchIds = []
    function collect(node) {
      const name   = node.name?.en?.toLowerCase() || ''
      const nameGu = node.name?.gu || ''
      if (name.includes(q) || nameGu.includes(query)) matchIds.push(node.id)
      if (node.children) node.children.forEach(collect)
    }
    collect(familyData)
    if (matchIds.length === 0) return

    const newExpanded = new Set(expanded)
    for (const id of matchIds) {
      const ancestors = findAncestorIds(familyData, id)
      if (ancestors) ancestors.forEach(a => newExpanded.add(a))
    }
    setExpanded(newExpanded)

    const firstId = matchIds[0]
    setTimeout(() => {
      const freshPos = {}
      buildPositions(familyData, 0, 50, newExpanded, freshPos)
      const p = freshPos[firstId]
      if (!p || !container.current) return
      const cw = container.current.clientWidth
      const ch = container.current.clientHeight
      setTfm(t => ({
        ...t,
        x: cw / 2 - (p.x + NW / 2) * t.scale,
        y: ch / 2 - (p.y + NH / 2) * t.scale,
      }))
    }, 50)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  // ── Download subtree as PDF ──────────────────────────────────────────────
  const downloadSubtree = useCallback(async (personId) => {
    setDlLoading(true)
    try {
      const rootPerson = personId ? findNode(familyData, personId) : familyData
      if (!rootPerson) return

      const subtreeIds = getSubtreeIds(rootPerson)

      const savedExpanded = new Set(expanded)
      const fullExpanded  = new Set([...expanded, ...subtreeIds])
      setExpanded(fullExpanded)

      await new Promise(r => setTimeout(r, 350))

      const freshPos = {}
      buildPositions(familyData, 0, 50, fullExpanded, freshPos)

      const padding = 40
      const subtreePosList = Object.entries(freshPos)
        .filter(([id]) => subtreeIds.has(id))
        .map(([, p]) => p)

      const minX = Math.min(...subtreePosList.map(p => p.x)) - padding
      const minY = Math.min(...subtreePosList.map(p => p.y)) - padding
      const maxX = Math.max(...subtreePosList.map(p => p.x + NW)) + padding
      const maxY = Math.max(...subtreePosList.map(p => p.y + NH)) + padding
      const cropW = maxX - minX
      const cropH = maxY - minY

      const host = document.createElement('div')
      host.style.cssText = `
        position: fixed; left: -10000px; top: 0;
        width: ${cropW}px; height: ${cropH}px;
        background: #fff8e7; overflow: hidden;
      `
      const clone = wrapperRef.current.cloneNode(true)
      clone.style.transform       = `translate(${-minX}px, ${-minY}px) scale(1)`
      clone.style.transformOrigin = 'top left'
      clone.style.position        = 'absolute'

      clone.querySelectorAll('[data-card]').forEach(el => {
        if (!subtreeIds.has(el.dataset.id)) el.style.visibility = 'hidden'
      })
      clone.querySelectorAll('[data-expbtn], [data-genbadge], [data-editbtn]').forEach(el => {
        el.style.display = 'none'
      })

      host.appendChild(clone)
      document.body.appendChild(host)

      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))

      const { default: html2canvas } = await import('html2canvas')
      const canvas = await html2canvas(host, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#fff8e7',
        logging: false,
      })
      document.body.removeChild(host)

      setExpanded(savedExpanded)

      const { jsPDF } = await import('jspdf')
      const pdfW = canvas.width  / 2
      const pdfH = canvas.height / 2
      const pdf = new jsPDF({
        orientation: pdfW > pdfH ? 'landscape' : 'portrait',
        unit: 'px',
        format: [pdfW, pdfH],
        hotfixes: ['px_scaling'],
      })
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, pdfW, pdfH)

      const nameSlug = (rootPerson.name?.en || rootPerson.name?.gu || 'family')
        .toLowerCase().replace(/\s+/g, '-')
      pdf.save(`${nameSlug}-family-tree.pdf`)

    } catch (err) {
      console.error('PDF export failed:', err)
    } finally {
      setDlLoading(false)
    }
  }, [expanded, familyData])

  const selPerson = selId ? findNode(familyData, selId) : null
  const genLabel  = lang === 'gu' ? 'પેઢી' : 'Gen'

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
        onExport={handleExport}
        onImport={handleImport}
        onResetData={handleReset}
        downloadSlot={
          <DownloadButton
            branchHeads={branchHeads}
            onDownload={downloadSubtree}
            loading={dlLoading}
            lang={lang}
          />
        }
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
          ref={wrapperRef}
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
              data-genbadge="1"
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
            const person = findNode(familyData, id)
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
                onEdit={openForEdit}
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
          ? ['🖱️ ખેંચો: ઝાડ ખસેડો', '🔍 +/−: ઝૂમ', '👆 ક્લિક: વિગત', '⊕ : સંતાનો', '✏️ : સંપાદન']
          : ['🖱️ Drag: Move tree', '🔍 +/−: Zoom', '👆 Click: Details', '⊕ : Children', '✏️ : Edit']
        ).map((s, i) => <p key={i}>{s}</p>)}
      </div>

      {selPerson && (
        <Modal
          person={selPerson}
          lang={lang}
          initialEdit={editMode}
          onUpdate={updatePerson}
          onClose={closeModal}
        />
      )}
    </>
  )
}
