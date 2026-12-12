import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { useTranslation } from 'react-i18next'
import type { Product, ProductTrashedFilter } from '../models/product'
import { productService } from '../services/product.service'

export interface ProductFilters {
  search: string
  categoryId: string
  companyId: string
  lowStock: boolean
  trashed: ProductTrashedFilter
}

const SEARCH_DELAY_MS = 350

/** Paginated product list with its filters; the search waits until the user stops typing. */
export const useProducts = () => {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<ProductFilters>({ search: '', categoryId: '', companyId: '', lowStock: false, trashed: '' })
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [products, setProducts] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  // Key of the request whose answer is on screen: loading while it differs from the current one.
  const [loadedKey, setLoadedKey] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setSearch(filters.search.trim()), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [filters.search])

  const requestKey = JSON.stringify([page, rowsPerPage, search, filters.categoryId, filters.companyId, filters.lowStock, filters.trashed, version])
  const loading = loadedKey !== requestKey

  useEffect(() => {
    // A slow answer for old filters must not overwrite the one for the current ones.
    let active = true
    productService
      .list({
        page: page + 1,
        per_page: rowsPerPage,
        search,
        category_id: filters.categoryId,
        company_id: filters.companyId,
        low_stock: filters.lowStock,
        trashed: filters.trashed,
      })
      .then((result) => {
        if (!active) return
        // Deactivating the last row of the last page leaves it empty: step back one page.
        if (result.data.length === 0 && page > 0) {
          setPage(page - 1)
          return
        }
        setProducts(result.data)
        setTotal(result.total)
        setLoadedKey(requestKey)
      })
      .catch(() => {
        if (!active) return
        toast.error(t('products.loadError'))
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [page, rowsPerPage, search, filters.categoryId, filters.companyId, filters.lowStock, filters.trashed, requestKey, t])

  const changeFilter = <K extends keyof ProductFilters>(key: K, value: ProductFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPage(0)
  }

  const changeRowsPerPage = (value: number) => {
    setRowsPerPage(value)
    setPage(0)
  }

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  return { products, total, loading, filters, changeFilter, page, setPage, rowsPerPage, changeRowsPerPage, reload }
}
