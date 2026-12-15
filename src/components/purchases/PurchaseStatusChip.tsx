import { useTranslation } from 'react-i18next'
import { Chip } from '@mui/material'
import type { PurchaseStatus } from '../../models/purchase'

export const PurchaseStatusChip = ({ status }: { status: PurchaseStatus }) => {
  const { t } = useTranslation()
  const accent = status === 'VALID' ? 'var(--color-success-text)' : 'var(--color-error-text)'
  return (
    <Chip
      size="small"
      label={t(status === 'VALID' ? 'purchases.statusValid' : 'purchases.statusVoided')}
      sx={{
        height: 22,
        fontSize: 11,
        fontWeight: 700,
        borderRadius: 999,
        color: accent,
        backgroundColor: `color-mix(in srgb, ${accent} 14%, transparent)`,
      }}
    />
  )
}
