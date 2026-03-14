import { useState, useEffect } from 'react'
import styles from './Modal.module.css'
import { gt, TR } from '../data/translations'

export default function Modal({ person, lang, initialEdit, onUpdate, onClose }) {
  const t    = TR[lang]
  const name = gt(person.name, lang)

  const [isEditing, setIsEditing] = useState(!!initialEdit)
  const [draft,     setDraft]     = useState(null)

  // Sync when a different person is opened
  useEffect(() => {
    setIsEditing(!!initialEdit)
    setDraft(null)
  }, [person.id, initialEdit])

  const startEdit = () => {
    setDraft({
      nameGu:    person.name?.gu    || '',
      nameEn:    person.name?.en    || '',
      spouseGu:  person.spouse?.gu  || '',
      spouseEn:  person.spouse?.en  || '',
      noteGu:    person.note?.gu    || '',
      noteEn:    person.note?.en    || '',
      gender:    person.gender      || 'male',
    })
    setIsEditing(true)
  }

  const cancelEdit = () => {
    setDraft(null)
    setIsEditing(false)
  }

  const saveEdit = () => {
    const patch = {
      name:   { gu: draft.nameGu,   en: draft.nameEn   },
      gender: draft.gender,
    }
    if (draft.spouseGu || draft.spouseEn)
      patch.spouse = { gu: draft.spouseGu, en: draft.spouseEn }
    else
      patch.spouse = undefined
    if (draft.noteGu || draft.noteEn)
      patch.note = { gu: draft.noteGu, en: draft.noteEn }
    else
      patch.note = undefined
    onUpdate(person.id, patch)
    setIsEditing(false)
    setDraft(null)
  }

  const set = (key, val) => setDraft(d => ({ ...d, [key]: val }))

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.box}>

        {/* ── Header ── */}
        <div className={styles.header}>
          <h3 className={styles.title}>
            {isEditing
              ? (lang === 'gu' ? 'માહિતી સંપાદિત કરો' : 'Edit Details')
              : name}
          </h3>
          <div className={styles.headerActions}>
            {!isEditing && (
              <button className={styles.editBtn} onClick={startEdit} title={lang === 'gu' ? 'સંપાદન' : 'Edit'}>
                ✏ {lang === 'gu' ? 'સંપાદન' : 'Edit'}
              </button>
            )}
            <button className={styles.close} onClick={onClose}>✕</button>
          </div>
        </div>

        {/* ── Body: View mode ── */}
        {!isEditing && (
          <div className={styles.body}>
            <div className={styles.row}>
              <span className={styles.label}>👤 {t.name}:</span>{name}
            </div>
            {person.spouse && (
              <div className={styles.row}>
                <span className={styles.label}>💑 {t.spouse}:</span>{gt(person.spouse, lang)}
              </div>
            )}
            <div className={styles.row}>
              <span className={styles.label}>{person.gender === 'male' ? '👨' : '👩'} {t.gender}:</span>
              {person.gender === 'male' ? t.male : t.female}
            </div>
            {person.note && (
              <div className={styles.row}>
                <span className={styles.label}>📝 {t.note}:</span>{gt(person.note, lang)}
              </div>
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
        )}

        {/* ── Body: Edit mode ── */}
        {isEditing && draft && (
          <div className={styles.editBody}>
            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabel}>👤 નામ / Name</div>
              <div className={styles.fieldRow}>
                <label>ગુ</label>
                <input
                  className={styles.input}
                  value={draft.nameGu}
                  onChange={e => set('nameGu', e.target.value)}
                  placeholder="ગુજરાતી નામ"
                />
              </div>
              <div className={styles.fieldRow}>
                <label>En</label>
                <input
                  className={styles.input}
                  value={draft.nameEn}
                  onChange={e => set('nameEn', e.target.value)}
                  placeholder="English name"
                />
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabel}>💑 જીવનસાથી / Spouse</div>
              <div className={styles.fieldRow}>
                <label>ગુ</label>
                <input
                  className={styles.input}
                  value={draft.spouseGu}
                  onChange={e => set('spouseGu', e.target.value)}
                  placeholder="ગુજરાતી નામ"
                />
              </div>
              <div className={styles.fieldRow}>
                <label>En</label>
                <input
                  className={styles.input}
                  value={draft.spouseEn}
                  onChange={e => set('spouseEn', e.target.value)}
                  placeholder="English name"
                />
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabel}>📝 નોંધ / Note</div>
              <div className={styles.fieldRow}>
                <label>ગુ</label>
                <input
                  className={styles.input}
                  value={draft.noteGu}
                  onChange={e => set('noteGu', e.target.value)}
                  placeholder="ટૂંકી નોંધ"
                />
              </div>
              <div className={styles.fieldRow}>
                <label>En</label>
                <input
                  className={styles.input}
                  value={draft.noteEn}
                  onChange={e => set('noteEn', e.target.value)}
                  placeholder="Short note"
                />
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabel}>⚥ લિંગ / Gender</div>
              <div className={styles.genderRow}>
                <label className={`${styles.genderOpt} ${draft.gender === 'male' ? styles.genderActive : ''}`}>
                  <input
                    type="radio" name="gender" value="male"
                    checked={draft.gender === 'male'}
                    onChange={() => set('gender', 'male')}
                  />
                  👨 {lang === 'gu' ? 'પુરુષ' : 'Male'}
                </label>
                <label className={`${styles.genderOpt} ${draft.gender === 'female' ? styles.genderActive : ''}`}>
                  <input
                    type="radio" name="gender" value="female"
                    checked={draft.gender === 'female'}
                    onChange={() => set('gender', 'female')}
                  />
                  👩 {lang === 'gu' ? 'સ્ત્રી' : 'Female'}
                </label>
              </div>
            </div>

            <div className={styles.editActions}>
              <button className={styles.saveBtn} onClick={saveEdit}>
                ✓ {lang === 'gu' ? 'સાચવો' : 'Save'}
              </button>
              <button className={styles.cancelBtn} onClick={cancelEdit}>
                ✕ {lang === 'gu' ? 'રદ કરો' : 'Cancel'}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
