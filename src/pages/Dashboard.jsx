import { useState, useEffect, useMemo } from 'react'
import { signOut } from 'firebase/auth'
import { ref, set, onValue } from 'firebase/database'
import { auth, db } from '../firebase'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceLine, ResponsiveContainer
} from 'recharts'
import { ACTIVE_SENSORS, getStatus } from '../data/mockData'
import { useRealtime } from '../hooks/useRealtime'
import SensorCard from '../components/SensorCard'
import AlertPanel from '../components/AlertPanel'
import LimitsModal from '../components/LimitsModal'
import styles from './Dashboard.module.css'

function buildDefaultLimits() {
  return Object.fromEntries(ACTIVE_SENSORS.map(s => [s.id, { ...s.limits }]))
}

const WaterLogo = ({ theme }) => (
  <img src={theme === 'dark' ? '/logo-dark.png' : '/logo-light.png'} alt="Waterlink" style={{ width: 56, height: 56, objectFit: 'contain', display: 'block' }} />
)

export default function Dashboard({ user, theme, onToggleTheme }) {
  const { current, history, averages, lastUpdate, connected } = useRealtime()
  const [limits, setLimits] = useState(buildDefaultLimits)
  const [limitsLoaded, setLimitsLoaded] = useState(false)
  const [dismissedAlerts, setDismissedAlerts] = useState([])
  const [showLimits, setShowLimits] = useState(false)
  const [activeSensor, setActiveSensor] = useState(ACTIVE_SENSORS[0].id)

  // Carrega limites do Firebase quando o usuário faz login
  useEffect(() => {
    const limitsRef = ref(db, `/usuarios/${user.uid}/limites`)
    const unsub = onValue(limitsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        setLimits(data)
      }
      setLimitsLoaded(true)
    }, { onlyOnce: true })
    return unsub
  }, [user.uid])

  // Salva limites no Firebase quando são alterados
  function handleSaveLimits(newLimits) {
    setLimits(newLimits)
    const limitsRef = ref(db, `/usuarios/${user.uid}/limites`)
    set(limitsRef, newLimits)
  }

  const alerts = useMemo(() => {
    return ACTIVE_SENSORS.flatMap(s => {
      const lim = limits[s.id]
      const val = current[s.id]
      const status = getStatus({ ...s, limits: lim }, val)
      if (status === 'ok') return []
      const isAbove = val > lim.okMax
      return [{
        sensorId: s.id,
        level: 'danger',
        label: s.label,
        message: `Valor ${isAbove ? 'acima' : 'abaixo'} do limite: ${val} ${s.unit} (ideal: ${lim.okMin}–${lim.okMax} ${s.unit})`,
      }]
    }).filter((_, i) => !dismissedAlerts.includes(i))
  }, [current, limits, dismissedAlerts])

  useEffect(() => { setDismissedAlerts([]) }, [current])

  const activeSensorDef = ACTIVE_SENSORS.find(s => s.id === activeSensor)
  const activeLimit = limits[activeSensor]

  const chartDataWithAvg = useMemo(() => {
    const avg = averages[activeSensor]
    return {
      data: history,
      avg: avg !== null && avg !== undefined ? +avg.toFixed(2) : null,
    }
  }, [history, averages, activeSensor])

  const lastUpdateStr = lastUpdate
    ? lastUpdate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) +
      ' ' +
      lastUpdate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : '--'

  async function handleLogout() {
    await signOut(auth)
  }

  if (!limitsLoaded) return null

  return (
    <div className={styles.layout}>
      <header className={styles.topbar}>
        <div className={styles.topLeft}>
          <WaterLogo theme={theme} />
          <span className={styles.logoName}>Waterlink</span>
          <div className={styles.connStatus}>
            <span className={`${styles.connDot} ${connected ? styles.online : styles.offline}`} />
            <span className={styles.connLabel}>{connected ? 'Online' : 'Offline'}</span>
          </div>
        </div>
        <div className={styles.topRight}>
          <span className={styles.updateTime} title="Última atualização recebida do dispositivo">↻ {lastUpdateStr}</span>
          <button className={styles.iconBtn} onClick={onToggleTheme} title="Alternar tema">
            {theme === 'dark' ? '☀' : '☾'}
          </button>
          <button className={styles.limitsBtn} onClick={() => setShowLimits(true)}>⚙ Limites</button>
          <span className={styles.userLabel}>{user.email}</span>
          <button className={styles.logoutBtn} onClick={handleLogout}>Sair</button>
        </div>
      </header>

      <main className={styles.main}>
        {alerts.length > 0 && (
          <section className={styles.alertBanner}>
            <div className={styles.sectionTitle}>
              <span className={styles.alertCount}>{alerts.length}</span>
              Alerta{alerts.length > 1 ? 's' : ''} Ativo{alerts.length > 1 ? 's' : ''}
            </div>
            <AlertPanel alerts={alerts} onDismiss={i => setDismissedAlerts(prev => [...prev, i])} />
          </section>
        )}

        <section>
          <h2 className={styles.sectionTitle}>Leituras em Tempo Real</h2>
          <div className={styles.cardsGrid}>
            {ACTIVE_SENSORS.map(s => (
              <div
                key={s.id}
                className={`${styles.cardWrapper} ${activeSensor === s.id ? styles.active : ''}`}
                onClick={() => setActiveSensor(s.id)}
              >
                <SensorCard sensor={{ ...s, limits: limits[s.id] }} value={current[s.id]} />
              </div>
            ))}
          </div>
        </section>

        <section className={styles.chartSection}>
          <div className={styles.chartHeader}>
            <div>
              <h2 className={styles.sectionTitle}>
                Histórico — {activeSensorDef.label}
                {activeSensorDef.unit ? ` (${activeSensorDef.unit})` : ''}
              </h2>
              <p className={styles.chartSub}>Últimas leituras</p>
            </div>
            <div className={styles.avgBox}>
              <span className={styles.avgLabel}>Média 7 dias</span>
              <span className={styles.avgValue}>
                {chartDataWithAvg.avg !== null ? `${chartDataWithAvg.avg} ${activeSensorDef.unit}` : '—'}
              </span>
            </div>
          </div>

          <div className={styles.sensorTabs}>
            {ACTIVE_SENSORS.map(s => (
              <button
                key={s.id}
                className={`${styles.tab} ${activeSensor === s.id ? styles.tabActive : ''}`}
                onClick={() => setActiveSensor(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className={styles.chartWrap}>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartDataWithAvg.data} margin={{ top: 8, right: 24, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.1)" />
                <XAxis dataKey="time" tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} interval={Math.floor(history.length / 6)} />
                <YAxis domain={[activeSensorDef.yMin, activeSensorDef.yMax]} tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} width={48} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontFamily: 'DM Sans' }} labelStyle={{ color: 'var(--text-secondary)', fontSize: 12 }} itemStyle={{ color: 'var(--text-primary)' }} />
                <ReferenceLine y={activeLimit.okMin} stroke="rgba(0,224,122,0.4)" strokeDasharray="4 4" label={{ value: 'Mín', fill: 'var(--status-ok)', fontSize: 10 }} />
                <ReferenceLine y={activeLimit.okMax} stroke="rgba(0,224,122,0.4)" strokeDasharray="4 4" label={{ value: 'Máx', fill: 'var(--status-ok)', fontSize: 10 }} />
                <ReferenceLine y={chartDataWithAvg.avg} stroke="var(--accent)" strokeDasharray="6 3" strokeWidth={1.5} />
                <Line type="monotone" dataKey={activeSensor} stroke="var(--accent)" strokeWidth={2} dot={{ r: 3, fill: 'var(--accent)', strokeWidth: 0 }} activeDot={{ r: 5, fill: '#fff', stroke: 'var(--accent)', strokeWidth: 2 }} animationDuration={400} name={activeSensorDef.label} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </main>

      {showLimits && (
        <LimitsModal limits={limits} onSave={handleSaveLimits} onClose={() => setShowLimits(false)} />
      )}
    </div>
  )
}