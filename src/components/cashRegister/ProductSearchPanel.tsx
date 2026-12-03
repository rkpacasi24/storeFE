import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Autocomplete, Paper, TextField } from '@mui/material'
import type { Product } from '../../models/product'
import { productService } from '../../services/product.service'
import { useShiftStore } from '../../store/shift'
import { formatMoney } from '../../utils/money'
import type { CartLine } from '../../hooks/useCart'

interface ProductSearchPanelProps {
  cart: CartLine[]
  onAdd: (product: Product) => void
}

const hasPrice = (product: Product) => product.price !== null && product.price > 0

/** Product search of the sale column. The catalog reloads after every sale or void, so the stock is current. */
export const ProductSearchPanel = ({ cart, onAdd }: ProductSearchPanelProps) => {
  const { t } = useTranslation()
  const version = useShiftStore((state) => state.version)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    productService
      .all()
      .then((list) => !cancelled && setProducts(list))
      .catch(() => undefined)
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [version])

  const remaining = (product: Product) => product.stock - (cart.find((line) => line.product.id === product.id)?.quantity ?? 0)

  return (
    <Paper
      className="p-3"
      elevation={0}
      sx={{ borderRadius: 4, border: '1px solid var(--color-line)', background: 'var(--color-surface)', color: 'var(--color-default)' }}
    >
      <Autocomplete
        options={products}
        loading={loading}
        open={open}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
        value={null}
        inputValue={search}
        onInputChange={(_, value) => setSearch(value)}
        onChange={(_, product) => {
          setOpen(false)
          setSearch('')
          if (product) onAdd(product)
        }}
        getOptionLabel={(option) => option.name}
        getOptionKey={(option) => option.id}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        getOptionDisabled={(option) => !hasPrice(option) || remaining(option) <= 0}
        noOptionsText={products.length === 0 ? t('cashRegister.products.empty') : t('cashRegister.products.noResults')}
        loadingText={t('cashRegister.loading')}
        slotProps={{ paper: { sx: { '& .MuiAutocomplete-noOptions': { color: 'var(--color-muted)' } } } }}
        renderOption={(props, option) => {
          const { key, ...optionProps } = props
          const left = remaining(option)
          return (
            <li key={key} {...optionProps} className={`${optionProps.className ?? ''} flex items-center justify-between gap-3 text-default`.trim()}>
              <span className="min-w-0">
                <span className="block truncate">{option.name}</span>
                <span className="block text-xs text-secondary">
                  {!hasPrice(option)
                    ? t('cashRegister.products.noPrice')
                    : left <= 0
                      ? t('cashRegister.products.outOfStock')
                      : t('cashRegister.products.stock', { count: left })}
                </span>
              </span>
              <span className="shrink-0 font-semibold">{hasPrice(option) ? formatMoney(option.price ?? 0) : '—'}</span>
            </li>
          )
        }}
        renderInput={(params) => (
          <TextField {...params} label={t('cashRegister.products.search')} placeholder={t('cashRegister.products.placeholder')} />
        )}
      />
    </Paper>
  )
}
