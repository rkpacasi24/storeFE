import QrCode2OutlinedIcon from '@mui/icons-material/QrCode2Outlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import type { SvgIconProps } from '@mui/material'

interface PaymentMethodIconProps extends SvgIconProps {
  code: string
}

/** QR icon for QR payments; any other method (cash and the unknown ones) shows the cash icon. */
export const PaymentMethodIcon = ({ code, ...iconProps }: PaymentMethodIconProps) =>
  code.toUpperCase() === 'QR' ? <QrCode2OutlinedIcon {...iconProps} /> : <PaymentsOutlinedIcon {...iconProps} />
