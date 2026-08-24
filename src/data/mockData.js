export const SENSORS = [
  {
    id: 'ph',
    label: 'pH',
    unit: '',
    yMin: 0,
    yMax: 14,
    limits: { okMin: 6.5, okMax: 8.5 },
    disabled: false,
  },
  {
    id: 'tds',
    label: 'TDS',
    unit: 'ppm',
    yMin: 0,
    yMax: 2000,
    limits: { okMin: 0, okMax: 500 },
    disabled: false,
  },
  {
    id: 'temperatura',
    label: 'Temperatura',
    unit: '°C',
    yMin: 0,
    yMax: 50,
    limits: { okMin: 15, okMax: 30 },
    disabled: false,
  },
]

export const ACTIVE_SENSORS = SENSORS.filter(s => !s.disabled)

export function getStatus(sensor, value) {
  if (value == null || isNaN(value)) return 'ok'
  const { okMin, okMax } = sensor.limits
  if (value >= okMin && value <= okMax) return 'ok'
  return 'danger'
}