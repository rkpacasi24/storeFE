import { api } from '../api/api'
import type { DailyReport } from '../models/report'

export const reportService = {
  /** Sales and profit of every day from `from` to `to` (YYYY-MM-DD, at most 92 days). ADMIN only. */
  async daily(from: string, to: string): Promise<DailyReport> {
    const { data } = await api.get<{ data: DailyReport }>('/report/daily', { params: { from, to } })
    return data.data
  },
}
