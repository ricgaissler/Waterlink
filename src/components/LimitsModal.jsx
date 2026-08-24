import { useState } from 'react'
import { SENSORS } from '../data/mockData'
import styles from './LimitsModal.module.css'

export default function LimitsModal({ limits, onSave, onClose }) {
  const [local, setLocal] = useState(limits)

  function handleChange(sensorId, field, value) {
    setLocal(prev => ({
      ...prev,
      [sensorId]: { ...prev[sensorId], [field]: parseFloat(value) || 0 }
    }))
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>Configurar Limites</h2>
          <button className={styles.close} onClick={onClose}>×</button>
        </div>
        <p className={styles.desc}>
          Valores fora do intervalo <span className={styles.ok}>Ideal</span> serão marcados como <span className={styles.danger}>Perigo</span> e gerarão alertas.
        </p>
        <div className={styles.sensors}>
          {SENSORS.map(s => {
            const lim = local[s.id] || s.limits
            return (
              <div key={s.id} className={styles.row}>
                <div className={styles.sensorName}>
                  <span>{s.label}</span>
                  {s.unit && <span className={styles.unit}>{s.unit}</span>}
                </div>
                <div className={styles.fields}>
                  <label>
                    <span className={styles.ok}>Ideal mín</span>
                    <input type="number" value={lim.okMin} onChange={e => handleChange(s.id, 'okMin', e.target.value)} step="0.01" />
                  </label>
                  <label>
                    <span className={styles.ok}>Ideal máx</span>
                    <input type="number" value={lim.okMax} onChange={e => handleChange(s.id, 'okMax', e.target.value)} step="0.01" />
                  </label>
                </div>
              </div>
            )
          })}
        </div>
        <div className={styles.actions}>
          <button className={styles.cancel} onClick={onClose}>Cancelar</button>
          <button className={styles.save} onClick={() => { onSave(local); onClose() }}>Salvar</button>
        </div>
      </div>
    </div>
  )
}