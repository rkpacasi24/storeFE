import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Button, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import type { Supplier, SupplierTrashedFilter } from '../models/supplier'
import { supplierService } from '../services/supplier.service'
import { useSuppliers } from '../hooks/useSuppliers'
import { errorStatus } from '../utils/apiError'
import { brandFilledBtnSx } from '../constants/styleComponents'
import { ConfirmDialog } from '../components/shared/ConfirmDialog'
import { SupplierFormModal } from '../components/suppliers/SupplierFormModal'
import { SupplierList } from '../components/suppliers/SupplierList'

const emptySelectSlotProps = { inputLabel: { shrink: true }, select: { displayEmpty: true } }

/** `undefined`: closed; `null`: creating; a supplier: editing it. */
type Editing = Supplier | null | undefined

export const SuppliersPage = () => {
  const { t } = useTranslation()
  const list = useSuppliers()
  const { filters, changeFilter, reload } = list
  const [editing, setEditing] = useState<Editing>(undefined)
  const [toggling, setToggling] = useState<Supplier | null>(null)
  const [saving, setSaving] = useState(false)

  const closeForm = useCallback(() => setEditing(undefined), [])

  const confirmToggle = async () => {
    if (!toggling) return
    const restoring = Boolean(toggling.deleted_at)
    setSaving(true)
    try {
      if (restoring) await supplierService.restore(toggling.id)
      else await supplierService.deactivate(toggling.id)
      toast.success(t(restoring ? 'suppliers.restored' : 'suppliers.deactivated', { name: toggling.name }))
      setToggling(null)
      reload()
    } catch (error) {
      if (errorStatus(error) === 409) {
        toast.info(t('suppliers.alreadyChanged'))
        setToggling(null)
        reload()
      } else toast.error(t(restoring ? 'suppliers.restoreError' : 'suppliers.deactivateError'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-3 sm:p-5 lg:p-8 flex flex-col gap-3 sm:gap-4">
      <Typography component="h1" variant="h5" fontWeight={800}>
        {t('suppliers.title')}
      </Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setEditing(null)}
          sx={{ ...brandFilledBtnSx, height: 40, flexShrink: 0, px: 2.5 }}
        >
          {t('suppliers.create')}
        </Button>
        <TextField
          size="small"
          placeholder={t('suppliers.search')}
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
          label={t('suppliers.columns.status')}
          value={filters.trashed}
          onChange={(e) => changeFilter('trashed', e.target.value as SupplierTrashedFilter)}
          sx={{ width: { xs: '100%', md: 170 } }}
          slotProps={emptySelectSlotProps}
        >
          <MenuItem value="">{t('suppliers.filterActive')}</MenuItem>
          <MenuItem value="only">{t('suppliers.filterInactive')}</MenuItem>
          <MenuItem value="with">{t('suppliers.filterAll')}</MenuItem>
        </TextField>
      </Stack>

      <SupplierList
        suppliers={list.suppliers}
        total={list.total}
        loading={list.loading}
        page={list.page}
        rowsPerPage={list.rowsPerPage}
        onPageChange={list.setPage}
        onRowsPerPageChange={list.changeRowsPerPage}
        onEdit={(supplier) => setEditing(supplier)}
        onToggleActive={setToggling}
      />

      {editing !== undefined && (
        <SupplierFormModal key={editing?.id ?? 'new'} supplierId={editing?.id ?? null} onClose={closeForm} onSaved={reload} />
      )}

      <ConfirmDialog
        open={toggling !== null}
        title={t(toggling?.deleted_at ? 'suppliers.restoreTitle' : 'suppliers.deactivateTitle')}
        message={t(toggling?.deleted_at ? 'suppliers.restoreMessage' : 'suppliers.deactivateMessage', { name: toggling?.name })}
        confirmText={t(toggling?.deleted_at ? 'suppliers.restore' : 'suppliers.deactivate')}
        tone={toggling?.deleted_at ? 'brand' : 'error'}
        loading={saving}
        onClose={() => setToggling(null)}
        onConfirm={confirmToggle}
      />
    </div>
  )
}
