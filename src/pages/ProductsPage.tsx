import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Button, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import type { Category } from '../models/category'
import type { Company } from '../models/company'
import type { Product, ProductTrashedFilter } from '../models/product'
import { productService } from '../services/product.service'
import { categoryService } from '../services/category.service'
import { companyService } from '../services/company.service'
import { useProducts } from '../hooks/useProducts'
import { errorStatus } from '../utils/apiError'
import { brandFilledBtnSx } from '../constants/styleComponents'
import { ConfirmDialog } from '../components/shared/ConfirmDialog'
import { ProductFormModal } from '../components/products/ProductFormModal'
import { ProductList } from '../components/products/ProductList'

/** Shows the empty option (Todas, Activos) instead of leaving the label inside the field. */
const emptySelectSlotProps = { inputLabel: { shrink: true }, select: { displayEmpty: true } }

/** `undefined`: closed; `null`: creating; a product: editing it. */
type Editing = Product | null | undefined

export const ProductsPage = () => {
  const { t } = useTranslation()
  const list = useProducts()
  const { filters, changeFilter, reload } = list
  const [categories, setCategories] = useState<Category[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [editing, setEditing] = useState<Editing>(undefined)
  const [toggling, setToggling] = useState<Product | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    categoryService
      .all()
      .then((result) => active && setCategories(result))
      .catch(() => active && toast.error(t('products.loadCategoriesError')))
    companyService
      .all()
      .then((result) => active && setCompanies(result))
      .catch(() => active && toast.error(t('products.loadCompaniesError')))
    return () => {
      active = false
    }
  }, [t])

  const closeForm = useCallback(() => setEditing(undefined), [])

  const confirmToggle = async () => {
    if (!toggling) return
    const restoring = Boolean(toggling.deleted_at)
    setSaving(true)
    try {
      if (restoring) await productService.restore(toggling.id)
      else await productService.deactivate(toggling.id)
      toast.success(t(restoring ? 'products.restored' : 'products.deactivated', { name: toggling.name }))
      setToggling(null)
      reload()
    } catch (error) {
      if (errorStatus(error) === 409) {
        // Someone else already did it: the list is just stale.
        toast.info(t('products.alreadyChanged'))
        setToggling(null)
        reload()
      } else toast.error(t(restoring ? 'products.restoreError' : 'products.deactivateError'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-3 sm:p-5 lg:p-8 flex flex-col gap-3 sm:gap-4">
      <Typography component="h1" variant="h5" fontWeight={800}>
        {t('products.title')}
      </Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setEditing(null)}
          sx={{ ...brandFilledBtnSx, height: 40, flexShrink: 0, px: 2.5 }}
        >
          {t('products.create')}
        </Button>
        <TextField
          size="small"
          placeholder={t('products.search')}
          value={filters.search}
          onChange={(e) => changeFilter('search', e.target.value)}
          sx={{ flex: { md: 1 }, maxWidth: { md: 360 } }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
          fullWidth
        />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ width: { xs: '100%', md: 'auto' } }}>
          <TextField
            select
            size="small"
            label={t('products.columns.company')}
            value={filters.companyId}
            onChange={(e) => changeFilter('companyId', e.target.value)}
            sx={{ flex: 1, minWidth: { md: 170 } }}
            slotProps={emptySelectSlotProps}
          >
            <MenuItem value="">{t('products.allCompanies')}</MenuItem>
            {companies.map((company) => (
              <MenuItem key={company.id} value={String(company.id)}>
                {company.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label={t('products.columns.category')}
            value={filters.categoryId}
            onChange={(e) => changeFilter('categoryId', e.target.value)}
            sx={{ flex: 1, minWidth: { md: 170 } }}
            slotProps={emptySelectSlotProps}
          >
            <MenuItem value="">{t('products.allCategories')}</MenuItem>
            {categories.map((category) => (
              <MenuItem key={category.id} value={String(category.id)}>
                {category.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label={t('products.columns.status')}
            value={filters.trashed}
            onChange={(e) => changeFilter('trashed', e.target.value as ProductTrashedFilter)}
            sx={{ flex: 1, minWidth: { md: 150 } }}
            slotProps={emptySelectSlotProps}
          >
            <MenuItem value="">{t('products.filterActive')}</MenuItem>
            <MenuItem value="only">{t('products.filterInactive')}</MenuItem>
            <MenuItem value="with">{t('products.filterAll')}</MenuItem>
          </TextField>
          <TextField
            select
            size="small"
            label={t('products.columns.stock')}
            value={filters.lowStock ? 'low' : ''}
            onChange={(e) => changeFilter('lowStock', e.target.value === 'low')}
            sx={{ flex: 1, minWidth: { md: 170 } }}
            slotProps={emptySelectSlotProps}
          >
            <MenuItem value="">{t('products.allStock')}</MenuItem>
            <MenuItem value="low">{t('products.lowStock')}</MenuItem>
          </TextField>
        </Stack>
      </Stack>

      <ProductList
        products={list.products}
        total={list.total}
        loading={list.loading}
        page={list.page}
        rowsPerPage={list.rowsPerPage}
        onPageChange={list.setPage}
        onRowsPerPageChange={list.changeRowsPerPage}
        onEdit={(product) => setEditing(product)}
        onToggleActive={setToggling}
      />

      {editing !== undefined && (
        <ProductFormModal
          key={editing?.id ?? 'new'}
          productId={editing?.id ?? null}
          categories={categories}
          companies={companies}
          onClose={closeForm}
          onSaved={reload}
        />
      )}

      <ConfirmDialog
        open={toggling !== null}
        title={t(toggling?.deleted_at ? 'products.restoreTitle' : 'products.deactivateTitle')}
        message={t(toggling?.deleted_at ? 'products.restoreMessage' : 'products.deactivateMessage', { name: toggling?.name })}
        confirmText={t(toggling?.deleted_at ? 'products.restore' : 'products.deactivate')}
        tone={toggling?.deleted_at ? 'brand' : 'error'}
        loading={saving}
        onClose={() => setToggling(null)}
        onConfirm={confirmToggle}
      />
    </div>
  )
}
