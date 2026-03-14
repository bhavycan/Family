/**
 * Seed script — run once:  npm run seed
 *
 * Reads the FAMILY tree from src/data/familyData.js,
 * flattens it into a flat array (each person gets a parentId + order),
 * writes server/data/family.json as a reference data file,
 * then inserts everything into MongoDB.
 */

import mongoose from 'mongoose'
import dotenv   from 'dotenv'
import { writeFile } from 'fs/promises'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

import { FAMILY } from '../src/data/familyData.js'
import Person     from './models/Person.js'

dotenv.config()

const __dir = dirname(fileURLToPath(import.meta.url))

/** Recursively flatten the nested tree into a flat array */
function flatten(node, parentId = null, order = 0) {
  const { children, ...rest } = node
  const record = { ...rest, parentId, order }
  const result = [record]
  if (children) children.forEach((child, i) => result.push(...flatten(child, node.id, i)))
  return result
}

const flat = flatten(FAMILY)

// Write family.json (flat format — the "separate JSON file")
const jsonPath = join(__dir, 'data', 'family.json')
await writeFile(jsonPath, JSON.stringify(flat, null, 2), 'utf8')
console.log(`Written ${flat.length} records to server/data/family.json`)

// Seed MongoDB
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/familytree'
await mongoose.connect(MONGO_URI)
console.log('MongoDB connected')

await Person.deleteMany({})
await Person.insertMany(flat)
console.log(`Seeded ${flat.length} persons into MongoDB`)

await mongoose.disconnect()
console.log('Done.')
