export const NW = 175  // node width
export const NH = 108  // node height
export const HG = 28   // horizontal gap
export const VG = 88   // vertical gap

export function leafCount(node, exp) {
  if (!node.children || !node.children.length || !exp.has(node.id)) return 1
  return node.children.reduce((s, c) => s + leafCount(c, exp), 0)
}

export function buildPositions(node, depth, xStart, exp, pos) {
  const lc = leafCount(node, exp)
  const totalW = lc * (NW + HG) - HG
  pos[node.id] = {
    x: xStart + (totalW - NW) / 2,
    y: depth * (NH + VG),
    depth,
  }
  if (node.children && exp.has(node.id)) {
    let cx = xStart
    for (const child of node.children) {
      buildPositions(child, depth + 1, cx, exp, pos)
      cx += leafCount(child, exp) * (NW + HG)
    }
  }
}

export function buildLines(node, pos, exp, lines) {
  if (!node.children || !exp.has(node.id)) return
  const pp = pos[node.id]
  if (!pp) return
  const px = pp.x + NW / 2
  const py = pp.y + NH
  const midY = py + VG / 2
  const cxs = node.children.map(c => pos[c.id]).filter(Boolean).map(p => p.x + NW / 2)
  if (!cxs.length) return

  lines.push({ x1: px, y1: py, x2: px, y2: midY, k: `vp-${node.id}` })
  if (cxs.length > 1)
    lines.push({ x1: Math.min(...cxs), y1: midY, x2: Math.max(...cxs), y2: midY, k: `h-${node.id}` })

  for (const child of node.children) {
    const cp = pos[child.id]
    if (!cp) continue
    const cx = cp.x + NW / 2
    lines.push({ x1: cx, y1: midY, x2: cx, y2: cp.y, k: `vc-${child.id}` })
    buildLines(child, pos, exp, lines)
  }
}
