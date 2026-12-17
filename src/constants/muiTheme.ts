import { createTheme, type Theme, type ThemeOptions } from '@mui/material/styles'

/**
 * MUI themes for light and dark mode, built from the same colours as
 * styles/tokens.css. MUI derives hover, focus and disabled shades from these
 * values, so they must be real colours, not `var(--color-*)`: keep them in
 * sync with tokens.css when a colour changes there.
 */
const tokens = {
  light: {
    canvas: '#f3f4f6',
    surface: '#ffffff',
    raised: '#f8fafc',
    default: '#0f172a',
    secondary: '#475569',
    disabled: '#cbd5e1',
    line: '#e2e8f0',
    lineStrong: '#cbd5e1',
    brand: '#16a34a',
    errorText: '#dc2626',
  },
  dark: {
    canvas: '#020617',
    surface: '#0f172a',
    raised: '#172033',
    default: '#e2e8f0',
    secondary: '#94a3b8',
    disabled: '#475569',
    line: '#334155',
    lineStrong: '#475569',
    brand: '#16a34a',
    errorText: '#f87171',
  },
} as const

type Mode = keyof typeof tokens

const PHONE_UP = '@media (min-width:600px)'

/** Headings a step smaller on a phone; from `sm` up they keep MUI's sizes. */
const typography: ThemeOptions['typography'] = {
  h4: { fontSize: '1.75rem', [PHONE_UP]: { fontSize: '2.125rem' } },
  h5: { fontSize: '1.25rem', [PHONE_UP]: { fontSize: '1.5rem' } },
  h6: { fontSize: '1.125rem', [PHONE_UP]: { fontSize: '1.25rem' } },
}

const themeOptions = (mode: Mode): ThemeOptions => {
  const color = tokens[mode]
  return {
    palette: {
      mode,
      background: { default: color.canvas, paper: color.surface },
      text: { primary: color.default, secondary: color.secondary, disabled: color.disabled },
      divider: color.line,
    },
    typography,
    components: {
      // Compact by default: 40px fields and denser table rows on every screen.
      MuiTextField: { defaultProps: { size: 'small' } },
      MuiFormControl: { defaultProps: { size: 'small' } },
      MuiTable: { defaultProps: { size: 'small' } },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiMenu: {
        styleOverrides: {
          paper: { border: `1px solid ${color.line}`, borderRadius: 12, boxShadow: '0 12px 30px rgba(15, 23, 42, 0.10)' },
        },
      },
      MuiAutocomplete: {
        defaultProps: { size: 'small' },
        styleOverrides: {
          paper: { border: `1px solid ${color.line}`, borderRadius: 12, boxShadow: '0 12px 30px rgba(15, 23, 42, 0.10)' },
          option: { color: color.default },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: { border: `1px solid ${color.line}`, borderRadius: 12, boxShadow: '0 12px 30px rgba(15, 23, 42, 0.10)' },
        },
      },
      MuiPopover: { styleOverrides: { paper: { border: `1px solid ${color.line}` } } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            color: color.default,
            backgroundColor: color.surface,
            '& .MuiOutlinedInput-notchedOutline': { borderColor: color.line },
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: color.lineStrong },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: color.brand },
            '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: color.errorText },
            '& .MuiInputBase-input.Mui-disabled': { WebkitTextFillColor: color.secondary },
          },
        },
      },
      MuiInputAdornment: {
        styleOverrides: { root: { color: color.secondary, '& .MuiSvgIcon-root': { color: color.secondary } } },
      },
      MuiSelect: { styleOverrides: { icon: { color: color.secondary } } },
      MuiInputLabel: {
        styleOverrides: { root: { color: color.secondary, '&.Mui-focused': { color: color.brand } } },
      },
      MuiTablePagination: {
        styleOverrides: {
          root: { color: color.secondary },
          selectLabel: { color: color.secondary },
          displayedRows: { color: color.secondary },
          selectIcon: { color: color.secondary },
          actions: { '& .MuiSvgIcon-root': { color: color.secondary } },
        },
      },
    },
  }
}

export const muiThemes: Record<Mode, Theme> = {
  light: createTheme(themeOptions('light')),
  dark: createTheme(themeOptions('dark')),
}
