import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { useShallow } from 'zustand/shallow'
import { Box, Button, CircularProgress, Divider, Paper, Stack, Typography } from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import LockOpenIcon from '@mui/icons-material/LockOpen'
import { useShiftStore } from '../../store/shift'
import { shiftService } from '../../services/shift.service'
import { ROUTES } from '../../constants/routes'
import { CurrencyInput } from '../shared/form/CurrencyInput'

/** Full-screen "open the till" panel, shown while the user has no open shift. */
export const ShiftOpenOverlay = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [paymentMethods, setShift] = useShiftStore(useShallow((state) => [state.paymentMethods, state.setShift]))
  const [amounts, setAmounts] = useState<Record<string, number | undefined>>({})
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (loading || paymentMethods.length === 0) return

    setLoading(true)
    try {
      const shift = await shiftService.open(paymentMethods.map((method) => ({ payment_method_code: method.code, amount: amounts[method.code] ?? 0 })))
      setShift(shift)
      toast.success(t('cashRegister.open.success'))
    } catch {
      toast.error(t('cashRegister.open.error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto py-6"
      sx={{ backgroundColor: 'var(--color-canvas)', backdropFilter: 'blur(2px)' }}
    >
      <Paper
        elevation={8}
        className="mx-4 w-full max-w-md"
        sx={{
          borderRadius: 3,
          overflow: 'hidden',
          backgroundColor: 'var(--color-surface)',
          color: 'var(--color-default)',
          border: '1px solid var(--color-line)',
        }}
      >
        <Box sx={{ backgroundColor: '#0284c7', color: 'white', textAlign: 'center', py: 3 }}>
          <LockOpenIcon sx={{ fontSize: 48, mb: 1 }} />
          <Typography variant="h5" fontWeight="bold">
            {t('cashRegister.open.title')}
          </Typography>
        </Box>
        <Divider sx={{ borderColor: 'var(--color-line)' }} />
        <Box sx={{ p: { xs: 2.5, sm: 4 } }}>
          <form onSubmit={handleSubmit} noValidate>
            <Box className="flex flex-col gap-4" sx={{ p: { xs: 0, sm: 2 }, mb: 2 }}>
              {paymentMethods.map((method) => (
                <CurrencyInput
                  key={method.code}
                  label={t('cashRegister.open.initialFor', { method: method.name })}
                  value={amounts[method.code]}
                  onChange={(value) => setAmounts((prev) => ({ ...prev, [method.code]: value }))}
                  helperText={t('cashRegister.open.initialHelp', { method: method.name })}
                  disabled={loading}
                />
              ))}
            </Box>

            <Stack direction="row" spacing={2}>
              <Button
                onClick={() => navigate(ROUTES.HOME)}
                variant="outlined"
                color="inherit"
                fullWidth
                startIcon={<ArrowBackIcon />}
                disabled={loading}
                sx={{
                  textTransform: 'none',
                  fontWeight: 'bold',
                  py: 1.3,
                  color: 'var(--color-default)',
                  borderColor: 'var(--color-line)',
                  '&:hover': { borderColor: 'var(--color-line-strong)' },
                }}
              >
                {t('cashRegister.back')}
              </Button>
              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading || paymentMethods.length === 0}
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <LockOpenIcon />}
                sx={{ textTransform: 'none', fontWeight: 'bold', py: 1.3, backgroundColor: '#0d9488', '&:hover': { backgroundColor: '#0f766e' } }}
              >
                {loading ? t('cashRegister.loading') : t('cashRegister.open.submit')}
              </Button>
            </Stack>
          </form>
        </Box>
      </Paper>
    </Box>
  )
}
