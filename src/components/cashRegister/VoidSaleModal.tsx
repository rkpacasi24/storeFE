import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Box, Button, Divider, Stack, TextField, Typography } from '@mui/material'
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined'
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined'
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import type { Sale } from '../../models/sale'
import { useShiftStore } from '../../store/shift'
import { saleService } from '../../services/sale.service'
import { formatMoney } from '../../utils/money'
import { formatDateTime } from '../../utils/date'
import { errorStatus } from '../../utils/apiError'
import { errorFilledBtnSx, secondaryOutlinedBtnSx } from '../../constants/styleComponents'
import { ModalStandard } from '../shared/ModalStandard'

const MIN_REASON_LENGTH = 5
const MAX_REASON_LENGTH = 200

const SummaryItem = ({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) => (
  <Stack direction="row" spacing={1.25} alignItems="flex-start">
    <Box sx={{ color: 'var(--color-secondary)', mt: 0.3 }}>{icon}</Box>
    <Box minWidth={0}>
      <Typography variant="caption" sx={{ color: 'var(--color-secondary)' }}>
        {label}
      </Typography>
      <Box sx={{ color: 'var(--color-default)', fontWeight: 700 }}>{children}</Box>
    </Box>
  </Stack>
)

/** Voids a sale of the open shift: its products go back to stock. */
export const VoidSaleModal = ({ sale, onClose }: { sale: Sale; onClose: () => void }) => {
  const { t } = useTranslation()
  const refresh = useShiftStore((state) => state.refresh)
  const [reason, setReason] = useState('')
  const [touched, setTouched] = useState(false)
  const [pending, setPending] = useState(false)

  const length = reason.trim().length
  const isValid = length >= MIN_REASON_LENGTH
  const errorMessage = touched ? (length === 0 ? t('cashRegister.void.reasonRequired') : !isValid ? t('cashRegister.void.reasonTooShort') : '') : ''

  const handleConfirm = async () => {
    setTouched(true)
    if (!isValid || pending) return
    setPending(true)
    try {
      await saleService.void(sale.id, reason.trim())
      toast.success(t('cashRegister.void.success', { id: sale.id }))
      onClose()
    } catch (error) {
      const status = errorStatus(error)
      toast.error(t(status === 409 ? 'cashRegister.void.alreadyVoided' : status === 403 ? 'cashRegister.void.forbidden' : 'cashRegister.void.error'))
      if (status === 409) onClose()
    } finally {
      setPending(false)
      void refresh()
    }
  }

  return (
    <ModalStandard isOpen onClose={pending ? () => undefined : onClose} title={t('cashRegister.void.title')}>
      <Stack spacing={2.5}>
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
          <Box>
            <Typography sx={{ color: 'var(--color-error-text)', fontWeight: 700, fontSize: 13 }}>{t('cashRegister.void.warning')}</Typography>
            <Typography sx={{ color: 'var(--color-error-text)', fontSize: 12 }}>{t('cashRegister.void.warningStock')}</Typography>
          </Box>
        </Box>

        <Box>
          <Typography fontWeight={800} mb={1.25} sx={{ color: 'var(--color-secondary)', letterSpacing: '0.02em' }}>
            {t('cashRegister.void.summaryTitle')}
          </Typography>
          <Box className="grid grid-cols-1 gap-4 rounded-3xl border border-line bg-raised p-4 sm:grid-cols-2">
            <SummaryItem icon={<PaidOutlinedIcon fontSize="small" />} label={t('cashRegister.view.total')}>
              {formatMoney(sale.total_amount)}
            </SummaryItem>
            <SummaryItem icon={<CalendarTodayOutlinedIcon fontSize="small" />} label={t('cashRegister.view.date')}>
              {formatDateTime(sale.created_at)}
            </SummaryItem>
            <SummaryItem icon={<PaymentsOutlinedIcon fontSize="small" />} label={t('cashRegister.view.method')}>
              {sale.payment_method_name}
            </SummaryItem>
            <SummaryItem icon={<PersonOutlineOutlinedIcon fontSize="small" />} label={t('cashRegister.view.seller')}>
              {sale.user?.name ?? '—'}
            </SummaryItem>
            <Box className="sm:col-span-2">
              <SummaryItem icon={<Inventory2OutlinedIcon fontSize="small" />} label={t('cashRegister.void.products')}>
                {sale.items.map((item) => `${item.quantity} × ${item.product_name ?? `#${item.product_id}`}`).join(', ')}
              </SummaryItem>
            </Box>
          </Box>
        </Box>

        <Box>
          <Typography component="label" htmlFor="void-sale-reason" sx={{ color: 'var(--color-default)', fontWeight: 700, fontSize: 14 }}>
            {t('cashRegister.void.reasonLabel')} <span style={{ color: 'var(--color-error-text)' }}>*</span>
          </Typography>
          <TextField
            id="void-sale-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value.slice(0, MAX_REASON_LENGTH))}
            onBlur={() => setTouched(true)}
            placeholder={t('cashRegister.void.reasonPlaceholder')}
            multiline
            minRows={3}
            fullWidth
            error={Boolean(errorMessage)}
            disabled={pending}
            sx={{ mt: 0.75 }}
          />
          <Stack direction="row" justifyContent="space-between" sx={{ mt: 0.5 }}>
            <Typography variant="caption" sx={{ color: errorMessage ? 'var(--color-error-text)' : 'var(--color-secondary)' }}>
              {errorMessage || t('cashRegister.void.reasonHelp')}
            </Typography>
            <Typography variant="caption" sx={{ color: 'var(--color-secondary)' }}>
              {reason.length}/{MAX_REASON_LENGTH}
            </Typography>
          </Stack>
        </Box>

        <Divider sx={{ borderColor: 'var(--color-line)' }} />

        <Stack direction="row" spacing={1.5} justifyContent="flex-end">
          <Button onClick={onClose} disabled={pending} variant="outlined" sx={secondaryOutlinedBtnSx}>
            {t('cashRegister.cancel')}
          </Button>
          <Button onClick={handleConfirm} disabled={!isValid || pending} variant="contained" sx={errorFilledBtnSx}>
            {pending ? t('cashRegister.void.loading') : t('cashRegister.void.confirm')}
          </Button>
        </Stack>
      </Stack>
    </ModalStandard>
  )
}
