export const TR = {
  gu: {
    title: 'શ્રી સાંકળચંદદાસ પટેલ પરિવાર',
    search: 'નામ શોધો...',
    expandAll: '📂 બધા ખોલો',
    collapseAll: '📁 બધા બંધ',
    members: 'કુલ સભ્યો',
    generations: 'પેઢીઓ',
    male: 'પુરુષ',
    female: 'સ્ત્રી',
    legend: 'સંકેત',
    instrTitle: 'સૂચનાઓ',
    instrs: ['🖱️ ખેંચો: ઝાડ ખસેડો', '🔍 +/−: ઝૂમ', '👆 ક્લિક: વિગત', '⊕ : સંતાનો'],
    name: 'નામ',
    spouse: 'પત્ની/પતિ',
    gender: 'જાતિ',
    note: 'નોંધ',
    children: 'સંતાનો',
    patriarch: 'મુખ્ય વડ',
    twoSons: 'બે પુત્રો: નાગરદાસ અને માધવદાસ',
    genLabel: 'પેઢી',
  },
  en: {
    title: 'Shri Sankalchanddas Patel Family',
    search: 'Search name...',
    expandAll: '📂 Expand All',
    collapseAll: '📁 Collapse All',
    members: 'Total Members',
    generations: 'Generations',
    male: 'Male',
    female: 'Female',
    legend: 'Legend',
    instrTitle: 'Instructions',
    instrs: ['🖱️ Drag: Move tree', '🔍 +/−: Zoom', '👆 Click: Details', '⊕ : Children'],
    name: 'Name',
    spouse: 'Spouse',
    gender: 'Gender',
    note: 'Note',
    children: 'Children',
    patriarch: 'Main Patriarch',
    twoSons: 'Two sons: Nagardas & Madhavdas',
    genLabel: 'Gen',
  },
}

export function gt(obj, lang) {
  if (!obj) return ''
  if (typeof obj === 'string') return obj
  return obj[lang] || obj.gu || obj.en || ''
}
