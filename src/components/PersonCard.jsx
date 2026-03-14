import styles from './PersonCard.module.css'
import { gt } from '../data/translations'
import { NW } from '../utils/layout'

export default function PersonCard({ person, pos, lang, query, expanded, onToggle, onSelect, onEdit }) {
  const name   = gt(person.name, lang)
  const spouse = gt(person.spouse, lang)
  const note   = gt(person.note, lang)
  const hasKids = person.children && person.children.length > 0
  const isExp   = expanded.has(person.id)
  const hl      = query.length >= 2 && name.toLowerCase().includes(query.toLowerCase())

  return (
    <div
      className={[
        styles.card,
        styles[person.gender],
        person.isRoot ? styles.root : '',
        hl ? styles.highlight : '',
      ].join(' ')}
      style={{ left: pos.x, top: pos.y, width: NW }}
      data-card="1"
      data-id={person.id}
      data-depth={pos.depth}
      onClick={() => onSelect(person.id)}
    >
      <span className={styles.icon}>{person.gender === 'male' ? '👨' : '👩'}</span>

      {person.isRoot && (
        <div className={styles.sub}>મુખ્ય વડ / Patriarch</div>
      )}

      <div className={[styles.name, person.isRoot ? styles.rootName : ''].join(' ')}>
        {name}
      </div>

      {person.isRoot && (
        <div className={styles.sub} style={{ marginTop: 4, fontSize: '0.68rem' }}>
          નાગરદાસ &amp; માધવદાસ
        </div>
      )}

      {spouse && (
        <div className={styles.spouse}>💑 {spouse}</div>
      )}

      {note && (
        <div className={styles.note}>({note})</div>
      )}

      {hasKids && (
        <button
          className={styles.expandBtn}
          data-expbtn="1"
          onClick={e => { e.stopPropagation(); onToggle(person.id) }}
        >
          {isExp ? '−' : '+'}
        </button>
      )}

     
    </div>
  )
}
