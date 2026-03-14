import { FAMILY } from './familyData'

const KEY = 'familyTreeData_v1'

/** Load saved data from localStorage, or fall back to the built-in FAMILY. */
export function loadData() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.warn('Could not load saved data:', e)
  }
  return JSON.parse(JSON.stringify(FAMILY)) // fresh deep clone of default
}

/** Persist the current tree to localStorage. */
export function saveData(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch (e) {
    console.warn('Could not save data:', e)
  }
}

/** Remove saved overrides and revert to built-in data. */
export function resetData() {
  localStorage.removeItem(KEY)
}

/** Trigger a JSON file download of the current tree. */
export function exportJSON(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = 'family-tree-data.json'
  a.click()
  URL.revokeObjectURL(url)
}

/** Read a JSON file chosen by the user and return its parsed content. */
export function importJSON() {
  return new Promise((resolve, reject) => {
    const input    = document.createElement('input')
    input.type     = 'file'
    input.accept   = '.json'
    input.onchange = e => {
      const file = e.target.files[0]
      if (!file) return reject(new Error('No file selected'))
      const reader = new FileReader()
      reader.onload  = ev => {
        try { resolve(JSON.parse(ev.target.result)) }
        catch { reject(new Error('Invalid JSON file')) }
      }
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsText(file)
    }
    input.click()
  })
}
