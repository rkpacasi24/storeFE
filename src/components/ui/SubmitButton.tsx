import { Button, CircularProgress, type ButtonProps } from '@mui/material'

type SubmitButtonProps = ButtonProps & {
  /** Swaps the label for a spinner and blocks the button. */
  loading?: boolean
}

/** Primary action of a form: one place decides how "busy" looks. */
export const SubmitButton = ({ loading = false, disabled, children, sx, ...rest }: SubmitButtonProps) => (
  <Button
    type="submit"
    variant="contained"
    fullWidth
    disableElevation
    disabled={disabled || loading}
    sx={{
      height: 44,
      borderRadius: '6px',
      backgroundColor: '#4f66ff',
      fontSize: 13,
      fontWeight: 700,
      textTransform: 'none',
      '&:hover': { backgroundColor: '#4358ec' },
      '&.Mui-disabled': { backgroundColor: '#b9c1ff', color: '#fff' },
      ...sx,
    }}
    {...rest}
  >
    {loading ? <CircularProgress size={18} color="inherit" /> : children}
  </Button>
)
