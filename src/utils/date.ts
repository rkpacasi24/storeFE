const dateTime = new Intl.DateTimeFormat('es-BO', { dateStyle: 'short', timeStyle: 'short' })
const date = new Intl.DateTimeFormat('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric' })
const time = new Intl.DateTimeFormat('es-BO', { hour: '2-digit', minute: '2-digit' })

export const formatDateTime = (iso?: string | null): string => (iso ? dateTime.format(new Date(iso)) : '—')
export const formatDate = (iso?: string | null): string => (iso ? date.format(new Date(iso)) : '—')
export const formatTime = (iso?: string | null): string => (iso ? time.format(new Date(iso)) : '—')

/** Today as YYYY-MM-DD in the device's time zone. */
export const todayDay = (): string => new Date().toLocaleDateString('en-CA')

/** A date without time (YYYY-MM-DD) as dd/mm/yyyy; new Date() would read it in UTC and show the day before. */
export const formatDay = (day?: string | null): string => {
  if (!day) return '—'
  const [year, month, dayOfMonth] = day.split('-')
  return `${dayOfMonth}/${month}/${year}`
}
