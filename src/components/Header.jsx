import styles from './Header.module.css'
import { TR } from '../data/translations'

export default function Header({ lang, onLang, query, onQuery, onExpandAll, onCollapseAll, onZoomIn, onZoomOut, onReset, onExport, onImport, onResetData, downloadSlot }) {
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

        {/* Data persistence controls */}
        <div className={styles.dataBtns}>
          <button className={styles.btn} onClick={onExport} title={lang === 'gu' ? 'JSON ફાઇલ ડાઉનલોડ કરો' : 'Export data as JSON file'}>
            📤 {lang === 'gu' ? 'નિકાસ' : 'Export'}
          </button>
          <button className={styles.btn} onClick={onImport} title={lang === 'gu' ? 'JSON ફાઇલ આયાત કરો' : 'Import data from JSON file'}>
            📥 {lang === 'gu' ? 'આયાત' : 'Import'}
          </button>
          <button className={`${styles.btn} ${styles.resetBtn}`} onClick={onResetData} title={lang === 'gu' ? 'મૂળ ડેટા પુનઃસ્થાપિત કરો' : 'Reset to original data'}>
            ↺ {lang === 'gu' ? 'રીસેટ' : 'Reset'}
          </button>
        </div>
      </div>
    </header>
  )
}
