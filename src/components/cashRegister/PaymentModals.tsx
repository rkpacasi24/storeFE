import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Button, Stack, TextField, Typography } from '@mui/material'
import { ModalStandard } from '../shared/ModalStandard'
import { CurrencyInput } from '../shared/form/CurrencyInput'
import { formatMoney, fromCents, toCents } from '../../utils/money'
import { brandFilledBtnSx, mutedTextSx, secondaryOutlinedBtnSx } from '../../constants/styleComponents'

const QUICK_AMOUNTS = [10, 20, 50, 100, 200]

interface CashPaymentProps {
  total: number
  loading: boolean
  onClose: () => void
  onConfirm: () => void
}

/** Cash: the amount received (with quick amounts) and the change to give back. Mounted only while open. */
export const ModalCashPayment = ({ total, loading, onClose, onConfirm }: CashPaymentProps) => {
  const { t } = useTranslation()
  const [received, setReceived] = useState<number | undefined>(undefined)
  const change = received === undefined ? 0 : Math.max(fromCents(toCents(received) - toCents(total)), 0)
  const enough = received !== undefined && toCents(received) >= toCents(total)

  return (
    <ModalStandard isOpen onClose={onClose} title={t('cashRegister.pay.cashTitle')}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="subtitle2" sx={mutedTextSx}>
            {t('cashRegister.pay.totalToPay')}
          </Typography>
          <Typography variant="h4" fontWeight={700} sx={{ color: 'var(--color-success-text)' }}>
            {formatMoney(total)}
          </Typography>
        </Box>

        <CurrencyInput label={t('cashRegister.pay.received')} value={received} onChange={setReceived} autoFocus />

        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
          {QUICK_AMOUNTS.map((amount) => (
            <Button
              key={amount}
              variant="outlined"
              onClick={() => setReceived(amount)}
              sx={{
                borderRadius: 999,
                textTransform: 'none',
                fontWeight: 700,
                color: 'var(--color-default)',
                borderColor: 'var(--color-line)',
                '&:hover': { borderColor: 'var(--color-line-strong)', backgroundColor: 'var(--color-overlay)' },
              }}
            >
              {formatMoney(amount)}
            </Button>
          ))}
          <Button
            variant="outlined"
            onClick={() => setReceived(total)}
            sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 700, color: 'var(--color-brand)', borderColor: 'var(--color-brand)' }}
          >
            {t('cashRegister.pay.exact')}
          </Button>
        </Stack>

        <Box>
          <Typography variant="subtitle2" sx={mutedTextSx}>
            {t('cashRegister.pay.change')}
          </Typography>
          <Typography variant="h5" fontWeight={600} sx={{ color: 'var(--color-default)' }}>
            {formatMoney(change)}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} justifyContent="flex-end">
          <Button variant="outlined" onClick={onClose} disabled={loading} sx={secondaryOutlinedBtnSx}>
            {t('cashRegister.cancel')}
          </Button>
          <Button variant="contained" disabled={!enough || loading} onClick={onConfirm} sx={brandFilledBtnSx}>
            {loading ? t('cashRegister.loading') : t('cashRegister.pay.complete')}
          </Button>
        </Stack>
      </Stack>
    </ModalStandard>
  )
}

interface NonCashPaymentProps {
  methodName: string
  total: number
  loading: boolean
  onClose: () => void
  onConfirm: (reference?: string) => void
}

/** QR, card…: an optional reference of the operation. Mounted only while open. */
export const ModalNonCashPayment = ({ methodName, total, loading, onClose, onConfirm }: NonCashPaymentProps) => {
  const { t } = useTranslation()
  const [reference, setReference] = useState('')

  return (
    <ModalStandard isOpen onClose={onClose} title={t('cashRegister.pay.otherTitle', { method: methodName })}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="subtitle2" sx={mutedTextSx}>
            {t('cashRegister.pay.totalToPay')}
          </Typography>
          <Typography variant="h4" fontWeight={700} sx={{ color: 'var(--color-success-text)' }}>
            {formatMoney(total)}
          </Typography>
        </Box>

        <TextField
          label={t('cashRegister.pay.reference')}
          value={reference}
          onChange={(event) => setReference(event.target.value)}
          fullWidth
          autoFocus
          helperText={t('cashRegister.pay.referenceOptional')}
          slotProps={{ htmlInput: { maxLength: 255 } }}
        />

        <Stack direction="row" spacing={1.5} justifyContent="flex-end">
          <Button variant="outlined" onClick={onClose} disabled={loading} sx={secondaryOutlinedBtnSx}>
            {t('cashRegister.cancel')}
          </Button>
          <Button variant="contained" disabled={loading} onClick={() => onConfirm(reference.trim() || undefined)} sx={brandFilledBtnSx}>
            {loading ? t('cashRegister.loading') : t('cashRegister.pay.complete')}
          </Button>
        </Stack>
      </Stack>
    </ModalStandard>
  )
}
