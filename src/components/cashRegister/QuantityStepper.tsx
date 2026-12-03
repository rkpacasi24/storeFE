import { IconButton, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import { useTranslation } from 'react-i18next'

interface QuantityStepperProps {
  quantity: number
  onChange: (quantity: number) => void
  /** Upper limit (the stock); the + button stops there. */
  max: number
}

/** − quantity + of a cart line. */
export const QuantityStepper = ({ quantity, onChange, max }: QuantityStepperProps) => {
  const { t } = useTranslation()
  const buttonSx = { border: '1px solid var(--color-line-strong)', color: 'var(--color-default)', p: '3px' }

  return (
    <div className="flex items-center justify-center gap-1">
      <IconButton
        size="small"
        disabled={quantity <= 1}
        onClick={() => onChange(quantity - 1)}
        sx={buttonSx}
        aria-label={t('cashRegister.cart.decrease')}
      >
        <RemoveIcon sx={{ fontSize: 16 }} />
      </IconButton>
      <Typography fontWeight={700} sx={{ minWidth: '2.5ch', textAlign: 'center', fontSize: '0.875rem' }}>
        {quantity}
      </Typography>
      <IconButton
        size="small"
        disabled={quantity >= max}
        onClick={() => onChange(quantity + 1)}
        sx={buttonSx}
        aria-label={t('cashRegister.cart.increase')}
      >
        <AddIcon sx={{ fontSize: 16 }} />
      </IconButton>
    </div>
  )
}
