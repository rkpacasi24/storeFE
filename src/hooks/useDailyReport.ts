import { useEffect, useState } from 'react'
import type { DailyReport } from '../models/report'
import { reportService } from '../services/report.service'

/** Days a report may cover, as the API allows. */
export const MAX_REPORT_DAYS = 92

const dayCount = (from: string, to: string) => (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000 + 1

export const isValidRange = (from: string, to: string) => Boolean(from && to) && from <= to && dayCount(from, to) <= MAX_REPORT_DAYS

/** Sales and profit per day; an invalid range (half typed, reversed or too long) waits instead of asking. */
export const useDailyReport = (from: string, to: string) => {
  const [report, setReport] = useState<DailyReport | null>(null)
  const [loadedKey, setLoadedKey] = useState('')
  const [failed, setFailed] = useState(false)
  const valid = isValidRange(from, to)
  const key = `${from}|${to}`

  useEffect(() => {
    if (!valid) return
    let active = true
    reportService
      .daily(from, to)
      .then((result) => {
        if (!active) return
        setReport(result)
        setFailed(false)
        setLoadedKey(key)
      })
      .catch(() => {
        if (!active) return
        setFailed(true)
        setLoadedKey(key)
      })
    return () => {
      active = false
    }
  }, [from, to, valid, key])

  return { report, valid, failed, loading: valid && loadedKey !== key }
}
