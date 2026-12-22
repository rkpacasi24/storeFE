/** Currency of the amounts shown. One place to change it. */
const CURRENCY = 'BOB'
const LOCALE = 'es-BO'

const formatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: CURRENCY,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export const formatMoney = (amount: number): string => formatter.format(amount || 0)

/** Cart math is done in integer cents, so 0.1 + 0.2 sums stay exact. */
export const toCents = (amount: number): number => Math.round((amount || 0) * 100)
export const fromCents = (cents: number): number => Number((cents / 100).toFixed(2))
