import { useState, type ChangeEvent } from 'react'
import { InputAdornment, TextField } from '@mui/material'

interface CurrencyInputProps {
  label?: string
  placeholder?: string
  size?: 'small' | 'medium'
  /** undefined means empty. */
  value: number | undefined
  onChange: (value: number | undefined) => void
  error?: string
  helperText?: string
  disabled?: boolean
  required?: boolean
  autoFocus?: boolean
  /** No text under the field: an error only turns the border red. */
  hideHelperText?: boolean
}

const MAX_INTEGER_DIGITS = 7
const ACCEPTABLE = new RegExp(`^\\d{0,${MAX_INTEGER_DIGITS}}([.,]\\d{0,2})?$`)

/**
 * Amount field: accepts "12", "12.5" or "12,50" (two decimals at most) and hands the
 * number up; the text the user typed is kept as is while they type.
 */
export const CurrencyInput = ({
  label,
  placeholder,
  size,
  value,
  onChange,
  error,
  helperText,
  disabled,
  required,
  autoFocus,
  hideHelperText,
}: CurrencyInputProps) => {
  const [raw, setRaw] = useState(value === undefined ? '' : String(value))
  const [lastValue, setLastValue] = useState(value)

  // A value set from outside (a quick-amount button, a reset) replaces what was typed.
  if (value !== lastValue) {
    setLastValue(value)
    const current = raw === '' ? undefined : Number(raw.replace(',', '.'))
    if (current !== value) setRaw(value === undefined ? '' : String(value))
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const typed = event.target.value
    if (!ACCEPTABLE.test(typed)) return
    setRaw(typed)
    const normalized = typed.replace(',', '.')
    const next = normalized === '' || normalized === '.' ? undefined : Number(normalized)
    setLastValue(next)
    onChange(next)
  }

  return (
    <TextField
      fullWidth
      label={label}
      placeholder={placeholder}
      size={size}
      value={raw}
      onChange={handleChange}
      error={Boolean(error)}
      helperText={hideHelperText ? undefined : error || helperText}
      disabled={disabled}
      required={required}
      autoFocus={autoFocus}
      slotProps={{
        htmlInput: { inputMode: 'decimal', 'aria-label': label ?? placeholder },
        input: { startAdornment: <InputAdornment position="start">Bs</InputAdornment> },
      }}
    />
  )
}
