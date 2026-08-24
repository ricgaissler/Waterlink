import { getStatus } from '../data/mockData'
import styles from './SensorCard.module.css'

export default function SensorCard({ sensor, value }) {
  const hasValue = value !== null && value !== undefined && !isNaN(value)
  const status = hasValue ? getStatus(sensor, value) : 'ok'
  const { okMin, okMax } = sensor.limits
  const pct = hasValue
    ? Math.min(100, Math.max(0, ((value - sensor.yMin) / (sensor.yMax - sensor.yMin)) * 100))
    : 0

  return (
    <div className={`${styles.card} ${hasValue ? styles[status] : styles.empty}`}>
      <div className={styles.header}>
        <span className={styles.label}>{sensor.label}</span>
        {hasValue
          ? <span className={`${styles.badge} ${styles[status]}`}>{status === 'ok' ? 'Ideal' : 'Perigo'}</span>
          : <span className={`${styles.badge} ${styles.nodata}`}>Sem dados</span>
        }
      </div>
      <div className={styles.value}>
        <span className={styles.number}>{hasValue ? value : '—'}</span>
        {hasValue && sensor.unit && <span className={styles.unit}>{sensor.unit}</span>}
      </div>
      <div className={styles.bar}>
        <div className={`${styles.barFill} ${styles[status]}`} style={{ width: `${pct}%` }} />
      </div>
      <div className={styles.range}>Ideal: {okMin} – {okMax} {sensor.unit}</div>
    </div>
  )
}