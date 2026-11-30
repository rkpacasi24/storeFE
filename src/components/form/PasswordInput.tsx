import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { IconButton, InputAdornment } from '@mui/material'
import { VisibilityOutlined, VisibilityOffOutlined } from '@mui/icons-material'
import { TextInput, type TextInputProps } from './TextInput'

type PasswordInputProps = Omit<TextInputProps, 'type' | 'startAdornment'>

/**
 * Password field that owns its own show/hide state, so no screen has to carry
 * it. The toggle sits on the left, aligned with the icons of the other fields:
 * padding 0 keeps its 19px icon on the same axis as theirs.
 */
export const PasswordInput = ({ disabled, ...rest }: PasswordInputProps) => {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)

  return (
    <TextInput
      {...rest}
      disabled={disabled}
      type={visible ? 'text' : 'password'}
      startAdornment={
        <InputAdornment position="start">
          <IconButton
            onClick={() => setVisible((prev) => !prev)}
            /* Keeps the caret in the field when the toggle is clicked. */
            onMouseDown={(e) => e.preventDefault()}
            disabled={disabled}
            aria-label={t(visible ? 'login.hidePassword' : 'login.showPassword')}
            sx={{
              padding: 0,
              color: '#737a90',
              '&:hover': { color: '#4f66ff', backgroundColor: 'transparent' },
            }}
          >
            {visible ? (
              <VisibilityOffOutlined sx={{ fontSize: 19 }} />
            ) : (
              <VisibilityOutlined sx={{ fontSize: 19 }} />
            )}
          </IconButton>
        </InputAdornment>
      }
    />
  )
}
