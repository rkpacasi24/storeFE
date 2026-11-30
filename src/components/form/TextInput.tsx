import type { ReactNode } from 'react'
import { TextField, type TextFieldProps } from '@mui/material'

export type TextInputProps = Omit<TextFieldProps, 'label' | 'error' | 'helperText'> & {
  id: string
  /** Rendered above the field, not as MUI's floating label. */
  label: string
  /** Already translated. Empty or undefined means the field is valid. */
  errorMessage?: string
  startAdornment?: ReactNode
}

/**
 * Field metrics from the design: 50px tall, 8px radius, the icon at 17px from
 * the left and the text starting at 50px (17 icon offset + 19 icon + 14 gap).
 */
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    height: 50,
    borderRadius: '8px',
    fontSize: 14,
    paddingLeft: '17px',
    backgroundColor: '#fff',
    '& fieldset': { borderColor: '#e3e6ef' },
    '&:hover fieldset': { borderColor: '#c9cfe0' },
    '&.Mui-focused fieldset': { borderColor: '#8c9aff', borderWidth: '1px' },
  },
  '& .MuiInputAdornment-root': { marginRight: '14px' },
  '& .MuiOutlinedInput-input': { padding: 0, color: '#27304d' },
  '& .MuiOutlinedInput-input::placeholder': { color: '#4a526f', opacity: 0.95 },
}

/** Text field with the label above it, the shape the designs use. */
export const TextInput = ({
  id,
  label,
  errorMessage,
  startAdornment,
  slotProps,
  ...rest
}: TextInputProps) => (
  <div className="flex flex-col gap-[9px]">
    <label htmlFor={id} className="text-[13px] font-bold text-[#111a42]">
      {label}
    </label>

    <TextField
      id={id}
      fullWidth
      error={Boolean(errorMessage)}
      helperText={errorMessage ?? ''}
      sx={fieldSx}
      slotProps={{ ...slotProps, input: { startAdornment, ...slotProps?.input } }}
      {...rest}
    />
  </div>
)
