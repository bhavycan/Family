import { useState } from 'react'
import styles from './DownloadButton.module.css'
import { gt } from '../data/translations'

/**
 * Pure UI component. All capture/PDF logic lives in App.jsx.
 * Props:
 *   branchHeads  – [{ node, depth }] list from getBranchHeads()
 *   onDownload   – (personId: string | null) => void
 *   loading      – bool
 *   lang         – 'gu' | 'en'
 */
export default function DownloadButton({ branchHeads, onDownload, loading, lang }) {
  const [open, setOpen] = useState(false)

  const handle = (id) => {
    setOpen(false)
    onDownload(id)
  }

  return (
    <div className={styles.wrap}>
      <button
        className={styles.btn}
        onClick={() => !loading && setOpen(o => !o)}
        disabled={loading}
        title={lang === 'gu' ? 'PDF ડાઉનલોડ' : 'Download PDF'}
      >
        {loading ? '⏳' : '⬇️'}&nbsp;PDF&nbsp;▾
      </button>

      {open && (
        <>
          <div className={styles.backdrop} onClick={() => setOpen(false)} />
          <div className={styles.dropdown}>

            {/* Full tree option */}
            <button className={`${styles.item} ${styles.fullTree}`} onClick={() => handle(null)}>
              🌳&nbsp;{lang === 'gu' ? 'સંપૂર્ણ ઝાડ' : 'Full Tree'}
            </button>

            <div className={styles.sep} />

            {/* One entry per branch head */}
            {branchHeads.map(({ node, depth }) => (
              <button
                key={node.id}
                className={styles.item}
                style={{ paddingLeft: 14 + depth * 14 }}
                onClick={() => handle(node.id)}
              >
                {depth === 0 ? '👑' : depth === 1 ? '🌿' : '🔹'}&nbsp;
                {gt(node.name, lang)}
                <span className={styles.count}>
                  &nbsp;({node.children?.length ?? 0})
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
