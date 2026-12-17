import { api } from '../api/api'
import type { BalanceItem, CloseReportItem, PaymentMethod, Shift, ShiftExpense } from '../models/shift'
import type { Sale } from '../models/sale'
import type { Paginated } from '../models/pagination'

/**
 * Cash shift endpoints. They call axios directly instead of httpService: the
 * screen needs the status and body of a failure (no open shift, already closed…)
 * to react to it, and httpService turns them into generic keys.
 */
export const shiftService = {
  async paymentMethods(): Promise<PaymentMethod[]> {
    const { data } = await api.get<{ data: PaymentMethod[] }>('/payment-method')
    return data.data
  },

  /**
   * The store's open shift, or null when there is none (404). Without one, the cash
   * counted at the last close comes along, to propose it when opening.
   */
  async active(): Promise<{ shift: Shift | null; lastCloseBalance: BalanceItem[] | null }> {
    try {
      const { data } = await api.get<{ data: Shift }>('/shift/active')
      return { shift: data.data, lastCloseBalance: null }
    } catch (error) {
      const response = (error as { response?: { status?: number; data?: { last_close_balance?: BalanceItem[] | null } } }).response
      if (response?.status === 404) return { shift: null, lastCloseBalance: response.data?.last_close_balance ?? null }
      throw error
    }
  },

  /** A shift with its totals; for ADMIN also its sales and profit. */
  async show(id: number): Promise<Shift> {
    const { data } = await api.get<{ data: Shift }>(`/shift/${id}`)
    return data.data
  },

  async open(initialBalance: { payment_method_code: string; amount: number }[]): Promise<Shift> {
    const { data } = await api.post<{ data: Shift }>('/shift/open', { initial_balance: initialBalance })
    return data.data
  },

  async close(id: number, report: CloseReportItem[], closingNotes?: string): Promise<Shift> {
    const { data } = await api.post<{ data: Shift }>(`/shift/${id}/close`, {
      report,
      closing_notes: closingNotes || null,
    })
    return data.data
  },

  async sales(id: number, params: { page?: number; per_page?: number; status?: string; user_id?: number } = {}) {
    const { data } = await api.get<Paginated<Sale>>(`/shift/${id}/sales`, { params })
    return data
  },

  async expenses(id: number, params: { page?: number; per_page?: number } = {}) {
    const { data } = await api.get<Paginated<ShiftExpense> & { totals: { expenses: number; refunds: number; total: number } }>(
      `/shift/${id}/expenses`,
      { params }
    )
    return data
  },

  async addExpense(
    id: number,
    body: { payment_method_code: string; amount: number; description?: string; sale_void_id?: number }
  ): Promise<ShiftExpense> {
    const { data } = await api.post<{ data: ShiftExpense }>(`/shift/${id}/expenses`, body)
    return data.data
  },

  async deleteExpense(id: number, expenseId: number): Promise<void> {
    await api.delete(`/shift/${id}/expenses/${expenseId}`)
  },
}
