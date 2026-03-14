import { Router } from 'express'
import Person from '../models/Person.js'

const router = Router()

/** Rebuild nested tree from flat array */
function buildTree(persons) {
  const map = {}
  persons.forEach(p => {
    map[p.id] = {
      id:     p.id,
      name:   p.name,
      gender: p.gender,
      ...(p.spouse?.gu || p.spouse?.en ? { spouse: p.spouse } : {}),
      ...(p.note?.gu   || p.note?.en   ? { note:   p.note   } : {}),
      ...(p.isRoot ? { isRoot: true } : {}),
      children: [],
    }
  })

  let root = null
  persons.forEach(p => {
    if (!p.parentId) {
      root = map[p.id]
    } else if (map[p.parentId]) {
      map[p.parentId].children.push(map[p.id])
    }
  })

  // Remove empty children arrays from leaf nodes
  function trim(node) {
    if (node.children.length === 0) delete node.children
    else node.children.forEach(trim)
  }
  if (root) trim(root)

  return root
}

// GET /api/family  →  full nested tree
router.get('/', async (req, res) => {
  try {
    const persons = await Person.find().sort({ order: 1 }).lean()
    const tree = buildTree(persons)
    if (!tree) return res.status(404).json({ error: 'No data found. Run the seed script.' })
    res.json(tree)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PUT /api/family/:id  →  update one person's fields
router.put('/:id', async (req, res) => {
  try {
    const { name, gender, spouse, note } = req.body
    const updated = await Person.findOneAndUpdate(
      { id: req.params.id },
      { $set: { name, gender, spouse: spouse ?? {}, note: note ?? {} } },
      { new: true }
    )
    if (!updated) return res.status(404).json({ error: 'Person not found' })
    res.json({ ok: true, person: updated })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
