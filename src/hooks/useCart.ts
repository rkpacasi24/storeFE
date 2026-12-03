import { useMemo, useReducer } from 'react'
import type { Product } from '../models/product'
import { fromCents, toCents } from '../utils/money'

export interface CartLine {
  product: Product
  quantity: number
}

type Action =
  | { type: 'add'; product: Product }
  | { type: 'setQuantity'; productId: number; quantity: number }
  | { type: 'remove'; productId: number }
  | { type: 'clear' }

/** Never more than the stock known for the product, never less than 1. */
const clampQuantity = (quantity: number, product: Product) =>
  Math.max(1, Math.min(Math.floor(quantity) || 1, product.stock))

const reducer = (lines: CartLine[], action: Action): CartLine[] => {
  switch (action.type) {
    case 'add': {
      const existing = lines.find((line) => line.product.id === action.product.id)
      if (!existing) {
        return action.product.stock > 0 ? [...lines, { product: action.product, quantity: 1 }] : lines
      }
      return lines.map((line) =>
        line === existing ? { ...line, quantity: clampQuantity(line.quantity + 1, line.product) } : line
      )
    }
    case 'setQuantity':
      return lines.map((line) =>
        line.product.id === action.productId
          ? { ...line, quantity: clampQuantity(action.quantity, line.product) }
          : line
      )
    case 'remove':
      return lines.filter((line) => line.product.id !== action.productId)
    case 'clear':
      return []
  }
}

export const useCart = () => {
  const [lines, dispatch] = useReducer(reducer, [])

  const total = useMemo(
    () => fromCents(lines.reduce((acc, line) => acc + toCents(line.product.price ?? 0) * line.quantity, 0)),
    [lines]
  )
  const units = useMemo(() => lines.reduce((acc, line) => acc + line.quantity, 0), [lines])

  return {
    lines,
    total,
    units,
    add: (product: Product) => dispatch({ type: 'add', product }),
    setQuantity: (productId: number, quantity: number) => dispatch({ type: 'setQuantity', productId, quantity }),
    remove: (productId: number) => dispatch({ type: 'remove', productId }),
    clear: () => dispatch({ type: 'clear' }),
  }
}
