export interface Product {
  id: number
  name: string
  base_price: number | null
  price: number | null
  stock: number
  category_id: number | null
}
