const dateTime = new Intl.DateTimeFormat('es-BO', { dateStyle: 'short', timeStyle: 'short' })
const date = new Intl.DateTimeFormat('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric' })
const time = new Intl.DateTimeFormat('es-BO', { hour: '2-digit', minute: '2-digit' })

export const formatDateTime = (iso?: string | null): string => (iso ? dateTime.format(new Date(iso)) : '—')
export const formatDate = (iso?: string | null): string => (iso ? date.format(new Date(iso)) : '—')
export const formatTime = (iso?: string | null): string => (iso ? time.format(new Date(iso)) : '—')
