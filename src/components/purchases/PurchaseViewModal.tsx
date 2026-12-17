import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Box, Button, CircularProgress, Divider, Stack, TextField, Typography } from '@mui/material'
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined'
import type { Purchase } from '../../models/purchase'
import { purchaseService } from '../../services/purchase.service'
import { errorStatus } from '../../utils/apiError'
import { formatMoney } from '../../utils/money'
import { formatDateTime, formatDay } from '../../utils/date'
import { errorFilledBtnSx, secondaryOutlinedBtnSx, halfOnMobileSx } from '../../constants/styleComponents'
import { ModalStandard } from '../shared/ModalStandard'
import { PurchaseStatusChip } from './PurchaseStatusChip'

const MIN_REASON = 3
const MAX_REASON = 255

interface PurchaseViewModalProps {
  purchaseId: number
  onClose: () => void
  onChanged: () => void
}

const Field = ({ label, value }: { label: string; value: string }) => (
  <Box minWidth={0}>
    <Typography variant="caption" sx={{ color: 'var(--color-secondary)' }}>
      {label}
    </Typography>
    <Typography fontWeight={700} sx={{ overflowWrap: 'anywhere' }}>
      {value}
    </Typography>
  </Box>
)

/** The detail of a purchase, with the option to void it. */
export const PurchaseViewModal = ({ purchaseId, onClose, onChanged }: PurchaseViewModalProps) => {
  const { t } = useTranslation()
  const [purchase, setPurchase] = useState<Purchase | null>(null)
  const [voiding, setVoiding] = useState(false)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    purchaseService
      .get(purchaseId)
      .then((row) => active && setPurchase(row))
      .catch(() => {
        if (!active) return
        toast.error(t('purchases.loadPurchaseError'))
        onClose()
      })
    return () => {
      active = false
    }
  }, [purchaseId, t, onClose])

  const handleVoid = async () => {
    if (!purchase) return
    if (reason.trim().length < MIN_REASON) {
      setReasonError(t('purchases.void.reasonRequired'))
      return
    }
    setSaving(true)
    try {
      setPurchase(await purchaseService.void(purchase.id, reason.trim()))
      toast.success(t('purchases.void.success'))
      setVoiding(false)
      onChanged()
    } catch (error) {
      const products = (error as { response?: { data?: { products?: { name: string }[] } } })?.response?.data?.products
      if (errorStatus(error) === 409 && products?.length) {
        const names = new Intl.ListFormat('es', { type: 'conjunction' }).format(products.map((product) => product.name))
        toast.error(t('purchases.void.stockTooLow', { names }))
      } else if (errorStatus(error) === 409) {
        toast.info(t('purchases.void.alreadyVoided'))
        setPurchase(await purchaseService.get(purchase.id).catch(() => purchase))
        setVoiding(false)
        onChanged()
      } else {
        toast.error(t('purchases.void.error'))
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <ModalStandard isOpen onClose={saving ? () => undefined : onClose} title={t('purchases.view.title', { id: purchaseId })} width={680}>
      {!purchase ? (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress size={28} />
        </Stack>
      ) : (
        <Stack spacing={2.5}>
          <Box className="grid grid-cols-1 gap-4 rounded-3xl border border-line bg-raised p-4 sm:grid-cols-2">
            <Field label={t('purchases.columns.supplier')} value={purchase.supplier?.name ?? '—'} />
            <Field label={t('purchases.columns.date')} value={formatDay(purchase.purchase_date)} />
            <Field
              label={t('purchases.paidWith.label')}
              value={
                purchase.paid_from_register
                  ? purchase.status === 'VOIDED' && !purchase.register_expense
                    ? t('purchases.paidWith.registerReturned')
                    : t('purchases.paidWith.register')
                  : t('purchases.paidWith.outside')
              }
            />
            <Field
              label={t('purchases.view.registeredBy')}
              value={`${purchase.registered_by?.name ?? '—'} · ${formatDateTime(purchase.created_at)}`}
            />
            <Box>
              <Typography variant="caption" sx={{ color: 'var(--color-secondary)', display: 'block' }}>
                {t('purchases.columns.status')}
              </Typography>
              <PurchaseStatusChip status={purchase.status} />
            </Box>
            {purchase.note && (
              <Box className="sm:col-span-2">
                <Field label={t('purchases.form.note')} value={purchase.note} />
              </Box>
            )}
            {purchase.status === 'VOIDED' && (
              <Box className="sm:col-span-2">
                <Field
                  label={t('purchases.view.voided')}
                  value={`${purchase.reason_voided ?? '—'} · ${purchase.voided_by?.name ?? '—'} · ${formatDateTime(purchase.voided_at)}`}
                />
              </Box>
            )}
          </Box>

          <Stack spacing={1}>
            {purchase.items?.map((item) => (
              <Box key={item.id} sx={{ p: 1.5, borderRadius: 3, border: '1px solid var(--color-line)' }}>
                <Stack direction="row" justifyContent="space-between" spacing={1.5}>
                  <Typography fontWeight={700} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                    {item.product.name ?? `#${item.product.id}`}
                  </Typography>
                  <Typography fontWeight={800} sx={{ whiteSpace: 'nowrap' }}>
                    {formatMoney(item.total)}
                  </Typography>
                </Stack>
                <Typography variant="body2" sx={{ color: 'var(--color-secondary)' }}>
                  {t('purchases.view.itemLine', { count: item.quantity, cost: formatMoney(item.unit_cost) })}
                  {item.expiry_date && ` · ${t('purchases.view.expires', { date: formatDay(item.expiry_date) })}`}
                </Typography>
              </Box>
            ))}
            <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ pt: 0.5 }}>
              <Typography fontWeight={700} sx={{ color: 'var(--color-secondary)' }}>
                {t('purchases.form.purchaseTotal')}
              </Typography>
              <Typography variant="h6" fontWeight={800}>
                {formatMoney(purchase.total_amount)}
              </Typography>
            </Stack>
          </Stack>

          {purchase.status === 'VALID' && voiding && (
            <Stack spacing={1.5}>
              <Box
                sx={{
                  display: 'flex',
                  gap: 1.25,
                  p: 1.75,
                  borderRadius: 3,
                  bgcolor: 'var(--color-error-bg)',
                  border: '1px solid var(--color-error-border)',
                }}
              >
                <ReportProblemOutlinedIcon fontSize="small" sx={{ mt: 0.2, color: 'var(--color-error-text)' }} />
                <Typography sx={{ color: 'var(--color-error-text)', fontWeight: 700, fontSize: 13 }}>{t('purchases.void.warning')}</Typography>
              </Box>
              <TextField
                label={t('purchases.void.reason')}
                placeholder={t('purchases.void.reasonPlaceholder')}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value.slice(0, MAX_REASON))
                  setReasonError('')
                }}
                error={Boolean(reasonError)}
                helperText={reasonError || ' '}
                disabled={saving}
                multiline
                minRows={2}
                autoFocus
                fullWidth
              />
            </Stack>
          )}

          {purchase.status === 'VALID' && (
            <>
              <Divider sx={{ borderColor: 'var(--color-line)' }} />
              <Stack direction="row" spacing={1.5} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  onClick={voiding ? () => setVoiding(false) : onClose}
                  disabled={saving}
                  sx={{ ...secondaryOutlinedBtnSx, ...halfOnMobileSx }}
                >
                  {t(voiding ? 'cashRegister.cancel' : 'purchases.view.close')}
                </Button>
                <Button
                  variant="contained"
                  onClick={voiding ? handleVoid : () => setVoiding(true)}
                  disabled={saving}
                  sx={{ ...errorFilledBtnSx, ...halfOnMobileSx }}
                >
                  {t(voiding ? 'purchases.void.confirm' : 'purchases.void.button')}
                </Button>
              </Stack>
            </>
          )}
        </Stack>
      )}
    </ModalStandard>
  )
}
