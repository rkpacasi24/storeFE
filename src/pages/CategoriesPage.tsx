import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Button, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import type { Category, CategoryTrashedFilter } from '../models/category'
import { categoryService } from '../services/category.service'
import { useCategories } from '../hooks/useCategories'
import { errorStatus } from '../utils/apiError'
import { brandFilledBtnSx } from '../constants/styleComponents'
import { ConfirmDialog } from '../components/shared/ConfirmDialog'
import { CategoryFormModal } from '../components/categories/CategoryFormModal'
import { CategoryList } from '../components/categories/CategoryList'

const emptySelectSlotProps = { inputLabel: { shrink: true }, select: { displayEmpty: true } }

/** `undefined`: closed; `null`: creating; a category: editing it. */
type Editing = Category | null | undefined

export const CategoriesPage = () => {
  const { t } = useTranslation()
  const list = useCategories()
  const { filters, changeFilter, reload } = list
  const [editing, setEditing] = useState<Editing>(undefined)
  const [toggling, setToggling] = useState<Category | null>(null)
  const [saving, setSaving] = useState(false)

  const closeForm = useCallback(() => setEditing(undefined), [])

  const confirmToggle = async () => {
    if (!toggling) return
    const restoring = Boolean(toggling.deleted_at)
    setSaving(true)
    try {
      if (restoring) await categoryService.restore(toggling.id)
      else await categoryService.deactivate(toggling.id)
      toast.success(t(restoring ? 'categories.restored' : 'categories.deactivated', { name: toggling.name }))
      setToggling(null)
      reload()
    } catch (error) {
      if (errorStatus(error) === 409) {
        toast.info(t('categories.alreadyChanged'))
        setToggling(null)
        reload()
      } else toast.error(t(restoring ? 'categories.restoreError' : 'categories.deactivateError'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-3 sm:p-5 lg:p-8 flex flex-col gap-3 sm:gap-4">
      <Typography component="h1" variant="h5" fontWeight={800}>
        {t('categories.title')}
      </Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setEditing(null)}
          sx={{ ...brandFilledBtnSx, height: 40, flexShrink: 0, px: 2.5 }}
        >
          {t('categories.create')}
        </Button>
        <TextField
          size="small"
          placeholder={t('categories.search')}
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
        <TextField
          select
          size="small"
          label={t('categories.columns.status')}
          value={filters.trashed}
          onChange={(e) => changeFilter('trashed', e.target.value as CategoryTrashedFilter)}
          sx={{ width: { xs: '100%', md: 170 } }}
          slotProps={emptySelectSlotProps}
        >
          <MenuItem value="">{t('categories.filterActive')}</MenuItem>
          <MenuItem value="only">{t('categories.filterInactive')}</MenuItem>
          <MenuItem value="with">{t('categories.filterAll')}</MenuItem>
        </TextField>
      </Stack>

      <CategoryList
        categories={list.categories}
        total={list.total}
        loading={list.loading}
        page={list.page}
        rowsPerPage={list.rowsPerPage}
        onPageChange={list.setPage}
        onRowsPerPageChange={list.changeRowsPerPage}
        onEdit={(category) => setEditing(category)}
        onToggleActive={setToggling}
      />

      {editing !== undefined && (
        <CategoryFormModal key={editing?.id ?? 'new'} categoryId={editing?.id ?? null} onClose={closeForm} onSaved={reload} />
      )}

      <ConfirmDialog
        open={toggling !== null}
        title={t(toggling?.deleted_at ? 'categories.restoreTitle' : 'categories.deactivateTitle')}
        message={t(toggling?.deleted_at ? 'categories.restoreMessage' : 'categories.deactivateMessage', { name: toggling?.name })}
        confirmText={t(toggling?.deleted_at ? 'categories.restore' : 'categories.deactivate')}
        tone={toggling?.deleted_at ? 'brand' : 'error'}
        loading={saving}
        onClose={() => setToggling(null)}
        onConfirm={confirmToggle}
      />
    </div>
  )
}
