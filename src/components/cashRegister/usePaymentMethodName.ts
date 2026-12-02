import { useCallback } from 'react'
import { useShiftStore } from '../../store/shift'

/** Display name of a payment method code, falling back to the code itself. */
export const usePaymentMethodName = () => {
  const paymentMethods = useShiftStore((state) => state.paymentMethods)
  return useCallback(
    (code: string) => paymentMethods.find((method) => method.code === code)?.name ?? code,
    [paymentMethods]
  )
}
