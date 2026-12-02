import { Button, Stack, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { ModalStandard } from './ModalStandard'
import { errorFilledBtnSx, brandFilledBtnSx, secondaryOutlinedBtnSx } from '../../constants/styleComponents'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmText?: string
  tone?: 'error' | 'brand'
  loading?: boolean
  onClose: () => void
  onConfirm: () => void
}

export const ConfirmDialog = ({ open, title, message, confirmText, tone = 'error', loading = false, onClose, onConfirm }: ConfirmDialogProps) => {
  const { t } = useTranslation()
  return (
    <ModalStandard isOpen={open} onClose={onClose} title={title} width={440}>
      <Typography sx={{ color: 'var(--color-default)', textAlign: 'center', mb: 3 }}>{message}</Typography>
      <Stack direction="row" spacing={1.5} justifyContent="flex-end">
        <Button variant="outlined" onClick={onClose} disabled={loading} sx={secondaryOutlinedBtnSx}>
          {t('cashRegister.cancel')}
        </Button>
        <Button variant="contained" onClick={onConfirm} disabled={loading} sx={tone === 'error' ? errorFilledBtnSx : brandFilledBtnSx}>
          {confirmText ?? t('cashRegister.confirm')}
        </Button>
      </Stack>
    </ModalStandard>
  )
}
