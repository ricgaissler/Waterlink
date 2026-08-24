import styles from './AlertPanel.module.css'

export default function AlertPanel({ alerts, onDismiss }) {
  if (!alerts.length) {
    return (
      <div className={styles.empty}>
        <span>✓</span>
        <p>Todos os parâmetros dentro dos limites</p>
      </div>
    )
  }

  return (
    <div className={styles.list}>
      {alerts.map((alert, i) => (
        <div key={i} className={`${styles.alert} ${styles[alert.level]}`}>
          <div className={styles.alertIcon}>
            {alert.level === 'danger' ? '⚠' : '△'}
          </div>
          <div className={styles.alertBody}>
            <span className={styles.alertTitle}>{alert.label}</span>
            <span className={styles.alertMsg}>{alert.message}</span>
          </div>
          <button className={styles.dismiss} onClick={() => onDismiss(i)} title="Dispensar">×</button>
        </div>
      ))}
    </div>
  )
}