import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Button, MenuItem, Stack, TextField, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import type { Supplier } from '../models/supplier'
import { supplierService } from '../services/supplier.service'
import { usePurchases } from '../hooks/usePurchases'
import { brandFilledBtnSx } from '../constants/styleComponents'
import { PurchaseList } from '../components/purchases/PurchaseList'
import { PurchaseFormModal } from '../components/purchases/PurchaseFormModal'
import { PurchaseViewModal } from '../components/purchases/PurchaseViewModal'

const emptySelectSlotProps = { inputLabel: { shrink: true }, select: { displayEmpty: true } }
const dateSlotProps = { inputLabel: { shrink: true } }

export const PurchasesPage = () => {
  const { t } = useTranslation()
  const list = usePurchases()
  const { filters, changeFilter, reload } = list
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [creating, setCreating] = useState(false)
  const [viewingId, setViewingId] = useState<number | null>(null)

  useEffect(() => {
    supplierService
      .all()
      .then(setSuppliers)
      .catch(() => toast.error(t('purchases.loadSuppliersError')))
  }, [t])

  const closeView = useCallback(() => setViewingId(null), [])
  const closeForm = useCallback(() => setCreating(false), [])

  return (
    <div className="p-3 sm:p-5 lg:p-8 flex flex-col gap-3 sm:gap-4">
      <Typography component="h1" variant="h5" fontWeight={800}>
        {t('purchases.title')}
      </Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setCreating(true)}
          sx={{ ...brandFilledBtnSx, height: 40, flexShrink: 0, px: 2.5 }}
        >
          {t('purchases.create')}
        </Button>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ flex: 1 }}>
          <TextField
            select
            size="small"
            label={t('purchases.columns.supplier')}
            value={filters.supplierId}
            onChange={(e) => changeFilter('supplierId', e.target.value)}
            sx={{ flex: 1, minWidth: { md: 200 }, maxWidth: { md: 280 } }}
            slotProps={emptySelectSlotProps}
          >
            <MenuItem value="">{t('purchases.allSuppliers')}</MenuItem>
            {suppliers.map((supplier) => (
              <MenuItem key={supplier.id} value={String(supplier.id)}>
                {supplier.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            type="date"
            size="small"
            label={t('purchases.from')}
            value={filters.from}
            onChange={(e) => changeFilter('from', e.target.value)}
            slotProps={dateSlotProps}
            sx={{ width: { xs: '100%', sm: 170 } }}
          />
          <TextField
            type="date"
            size="small"
            label={t('purchases.to')}
            value={filters.to}
            onChange={(e) => changeFilter('to', e.target.value)}
            slotProps={dateSlotProps}
            sx={{ width: { xs: '100%', sm: 170 } }}
          />
        </Stack>
      </Stack>

      <PurchaseList
        purchases={list.purchases}
        total={list.total}
        loading={list.loading}
        notice={list.validRange ? null : t('purchases.invalidRange')}
        page={list.page}
        rowsPerPage={list.rowsPerPage}
        onPageChange={list.setPage}
        onRowsPerPageChange={list.changeRowsPerPage}
        onOpen={(purchase) => setViewingId(purchase.id)}
      />

      {creating && <PurchaseFormModal suppliers={suppliers} onClose={closeForm} onSaved={reload} />}
      {viewingId !== null && <PurchaseViewModal purchaseId={viewingId} onClose={closeView} onChanged={reload} />}
    </div>
  )
}
