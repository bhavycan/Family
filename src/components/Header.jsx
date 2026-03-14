import styles from './Header.module.css'
import { TR } from '../data/translations'

export default function Header({ lang, onLang, query, onQuery, onExpandAll, onCollapseAll, onZoomIn, onZoomOut, onReset, downloadSlot }) {
  const t = TR[lang]

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>🙏 {t.title}</h1>

      <div className={styles.controls}>
        {/* Language toggle */}
        <div className={styles.langToggle}>
          <button className={`${styles.langBtn} ${lang === 'gu' ? styles.active : ''}`} onClick={() => onLang('gu')}>ગુજરાતી</button>
          <button className={`${styles.langBtn} ${lang === 'en' ? styles.active : ''}`} onClick={() => onLang('en')}>English</button>
        </div>

        {/* Search */}
        <div className={styles.searchBox}>
          <input
            type="text"
            placeholder={t.search}
            value={query}
            onChange={e => onQuery(e.target.value)}
          />
          <span className={styles.searchIcon}>🔍</span>
        </div>

        {/* Zoom */}
        <div className={styles.zoom}>
          <button className={`${styles.btn} ${styles.zoomBtn}`} onClick={onZoomIn}>+</button>
          <button className={`${styles.btn} ${styles.zoomBtn}`} onClick={onZoomOut}>−</button>
          <button className={`${styles.btn} ${styles.zoomBtn}`} onClick={onReset}>⌂</button>
        </div>

        <button className={styles.btn} onClick={onExpandAll}>{t.expandAll}</button>
        <button className={styles.btn} onClick={onCollapseAll}>{t.collapseAll}</button>
        {downloadSlot}
      </div>
    </header>
  )
}
