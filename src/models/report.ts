import type { ProfitWithSellers } from './shift'

export interface DailyProfit extends ProfitWithSellers {
  /** The store's day, YYYY-MM-DD. */
  date: string
}

export interface DailyReport {
  from: string
  to: string
  total: ProfitWithSellers
  days: DailyProfit[]
}
