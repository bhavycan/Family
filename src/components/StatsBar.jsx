import styles from './StatsBar.module.css'
import { TR } from '../data/translations'

export default function StatsBar({ lang, stats }) {
  const t = TR[lang]
  return (
    <div className={styles.bar}>
      <div className={styles.stat}>👨‍👩‍👧‍👦 {t.members}: <strong>{stats.t}</strong></div>
      <div className={styles.stat}>🌳 {t.generations}: <strong>7+</strong></div>
      <div className={styles.stat}>👨 {t.male}: <strong>{stats.m}</strong></div>
      <div className={styles.stat}>👩 {t.female}: <strong>{stats.f}</strong></div>
    </div>
  )
}
