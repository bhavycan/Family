import styles from './Modal.module.css'
import { gt, TR } from '../data/translations'

export default function Modal({ person, lang, onClose }) {
  const t    = TR[lang]
  const name = gt(person.name, lang)

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.box}>
        <div className={styles.header}>
          <h3 className={styles.title}>{name}</h3>
          <button className={styles.close} onClick={onClose}>✕</button>
        </div>

        <div className={styles.body}>
          <div className={styles.row}><span className={styles.label}>👤 {t.name}:</span>{name}</div>
          {person.spouse && (
            <div className={styles.row}><span className={styles.label}>💑 {t.spouse}:</span>{gt(person.spouse, lang)}</div>
          )}
          <div className={styles.row}>
            <span className={styles.label}>{person.gender === 'male' ? '👨' : '👩'} {t.gender}:</span>
            {person.gender === 'male' ? t.male : t.female}
          </div>
          {person.note && (
            <div className={styles.row}><span className={styles.label}>📝 {t.note}:</span>{gt(person.note, lang)}</div>
          )}

          {person.children && person.children.length > 0 && (
            <div className={styles.children}>
              <h4>👶 {t.children} ({person.children.length})</h4>
              <ul>
                {person.children.map(c => (
                  <li key={c.id}>{c.gender === 'male' ? '👦' : '👧'} {gt(c.name, lang)}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
