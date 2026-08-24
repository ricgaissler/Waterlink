import { useState, useEffect } from 'react'

import {
  ref,
  onValue,
  query,
  limitToLast
} from 'firebase/database'

import { db } from '../firebase'

// =====================================================
// CONFIG
// =====================================================

const DEVICE_ID = 'esp32_01'

const OFFLINE_TIMEOUT = 15000

// =====================================================
// PUSH KEY → DATA
// =====================================================

function pushKeyToTime(key) {

  const PUSH_CHARS =
    '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz'

  let timestamp = 0

  key.substring(0, 8)
    .split('')
    .forEach(c => {

      timestamp =
        timestamp * 64 +
        PUSH_CHARS.indexOf(c)
    })

  const d = new Date(timestamp)

  return (

    d.getDate()
      .toString()
      .padStart(2, '0')

    + '/'

    +

    (d.getMonth() + 1)
      .toString()
      .padStart(2, '0')

    + ' '

    +

    d.getHours()
      .toString()
      .padStart(2, '0')

    + ':'

    +

    d.getMinutes()
      .toString()
      .padStart(2, '0')
  )
}

// =====================================================
// HOOK
// =====================================================

export function useRealtime() {

  // =====================================================
  // STATES
  // =====================================================

  const [current, setCurrent] =
    useState({
      ph: null,
      tds: null,
      temperatura: null
    })

  const [history, setHistory] =
    useState([])

  const [averages, setAverages] =
    useState({
      tds: null,
      temperatura: null,
      ph: null
    })

  const [lastUpdate, setLastUpdate] =
    useState(null)

  const [connected, setConnected] =
    useState(false)

  // =====================================================
  // EFFECT
  // =====================================================

  useEffect(() => {

    let offlineTimer = null

    // ===================================================
    // PATHS
    // ===================================================

    const basePath =
      `/dispositivos/${DEVICE_ID}`

    // ===================================================
    // MONITORAMENTO ATUAL
    // ===================================================

    const currentRef =
      ref(
        db,
        `${basePath}/monitoramento_atual`
      )

    const unsubCurrent =
      onValue(

        currentRef,

        (snapshot) => {

          const data = snapshot.val()

          if (!data)
            return

          const now = Date.now()

          setCurrent({

            ph:
              data.ph ?? null,

            tds:
              data.tds ?? null,

            temperatura:
              data.temperatura ?? null,
          })

          setLastUpdate(new Date(now))

          setConnected(true)

          clearTimeout(offlineTimer)

          offlineTimer =
            setTimeout(() => {

              setConnected(false)

            }, OFFLINE_TIMEOUT)
        },

        () => setConnected(false)
      )

    // ===================================================
    // MÉDIAS
    // ===================================================

    const avgRef =
      ref(
        db,
        `${basePath}/media_semanal`
      )

    const unsubAvg =
      onValue(avgRef, (snapshot) => {

        const data = snapshot.val()

        if (!data)
          return

        setAverages({

          tds:
            data.media_tds_7dias ?? null,

          temperatura:
            data.media_temp_7dias ?? null,

          ph:
            data.media_ph_7dias ?? null,
        })
      })

    // ===================================================
    // HISTÓRICO
    // ===================================================

    const histRef =
      query(

        ref(
          db,
          `${basePath}/historico_horario`
        ),

        limitToLast(168)
      )

    const unsubHistory =
      onValue(histRef, (snapshot) => {

        const data = snapshot.val()

        if (!data)
          return

        const entries =
          Object.entries(data)

            .map(([key, entry]) => ({

              time:
                pushKeyToTime(key),

              ph:
                entry.ph ?? null,

              tds:
                entry.tds ?? null,

              temperatura:
                entry.temperatura ?? null,
            }))

        setHistory(entries)
      })

    // ===================================================
    // CLEANUP
    // ===================================================

    return () => {

      unsubCurrent()

      unsubAvg()

      unsubHistory()

      clearTimeout(offlineTimer)
    }

  }, [])

  // =====================================================
  // RETURN
  // =====================================================

  return {

    current,

    history,

    averages,

    lastUpdate,

    connected
  }
}