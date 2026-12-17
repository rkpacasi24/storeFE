/**
 * MUI `sx` styles shared by the sale screen, taken from the gym app so both look alike.
 * They read the theme tokens (var(--color-*)), so they follow light and dark mode.
 */

/** Shape, typography and disabled state shared by the outlined action buttons. */
export const actionButtonBaseSx = {
  borderRadius: '12px',
  textTransform: 'none',
  fontWeight: 700,
  fontSize: '.95rem',
  boxShadow: 'none',
  '&.Mui-disabled': { opacity: 0.35, color: 'var(--color-muted)', borderColor: 'var(--color-line)', backgroundColor: 'transparent' },
} as const

/** A pair of action buttons side by side on a phone, each taking half the row; from `sm` up they keep their width. */
export const halfOnMobileSx = { flex: { xs: 1, sm: 'none' } } as const

/** Neutral outlined button (e.g. Cancel). */
export const secondaryOutlinedBtnSx = {
  ...actionButtonBaseSx,
  backgroundColor: 'transparent',
  color: 'var(--color-default)',
  borderColor: 'var(--color-line-strong)',
  '&:hover': { boxShadow: 'none', backgroundColor: 'var(--color-raised)', borderColor: 'var(--color-line-strong)' },
} as const

/** Solid green button of the main action of a modal (complete sale, save…). */
export const brandFilledBtnSx = {
  ...actionButtonBaseSx,
  backgroundColor: 'var(--color-brand)',
  borderColor: 'var(--color-brand)',
  color: '#fff',
  '&:hover': { boxShadow: 'none', backgroundColor: 'var(--color-brand-hover)', borderColor: 'var(--color-brand-hover)', color: '#fff' },
  '&.Mui-disabled': { opacity: 0.45, backgroundColor: 'var(--color-brand)', borderColor: 'var(--color-brand)', color: '#fff' },
} as const

/** Solid red button (void, delete). */
export const errorFilledBtnSx = {
  ...actionButtonBaseSx,
  backgroundColor: 'var(--color-error-solid)',
  borderColor: 'var(--color-error-solid)',
  color: '#fff',
  '&:hover': { boxShadow: 'none', backgroundColor: 'var(--color-error-solid-hover)', borderColor: 'var(--color-error-solid-hover)', color: '#fff' },
  '&.Mui-disabled': { opacity: 0.45, backgroundColor: 'var(--color-error-solid)', borderColor: 'var(--color-error-solid)', color: '#fff' },
} as const

export const outlinedActionBtnSx = {
  borderRadius: '12px',
  textTransform: 'none' as const,
  fontWeight: 700,
  fontSize: '0.85rem',
  lineHeight: 1.2,
  minHeight: 36,
  py: '8px',
  px: '16px',
  whiteSpace: 'nowrap' as const,
  boxShadow: 'none',
  backgroundColor: 'transparent',
}

export const outlinedActionBtnSmSx = {
  ...outlinedActionBtnSx,
  fontSize: '0.8rem',
  minHeight: 34,
  py: '6px',
  px: '12px',
}

const OUTLINED_TONES = {
  error: {
    color: 'var(--color-error-text)',
    border: 'var(--color-error-border)',
    hoverBg: 'var(--color-error-bg)',
    hoverBorder: 'var(--color-error-text)',
    hoverColor: undefined,
  },
  brand: {
    color: 'var(--color-brand)',
    border: 'var(--color-brand)',
    hoverBg: 'var(--color-success-bg)',
    hoverBorder: 'var(--color-brand-hover)',
    hoverColor: 'var(--color-brand-hover)',
  },
  info: {
    color: 'var(--color-info-text)',
    border: 'var(--color-info-border)',
    hoverBg: 'var(--color-info-bg)',
    hoverBorder: 'var(--color-info-text)',
    hoverColor: undefined,
  },
  refund: {
    color: 'var(--color-refund)',
    border: 'var(--color-refund-border)',
    hoverBg: 'var(--color-refund-soft)',
    hoverBorder: 'var(--color-refund-hover)',
    hoverColor: undefined,
  },
}

export type OutlinedTone = keyof typeof OUTLINED_TONES

/** Colours, hover and disabled state of a tone on top of a size (`outlinedActionBtnSx`…). */
export const outlinedToneBtnSx = <T extends object>(tone: OutlinedTone, base: T) => {
  const palette = OUTLINED_TONES[tone]
  return {
    ...base,
    color: palette.color,
    borderColor: palette.border,
    '&:hover': {
      boxShadow: 'none',
      backgroundColor: palette.hoverBg,
      borderColor: palette.hoverBorder,
      ...(palette.hoverColor && { color: palette.hoverColor }),
    },
    '&.Mui-disabled': {
      opacity: 0.35,
      color: 'var(--color-muted)',
      borderColor: 'var(--color-line)',
      backgroundColor: 'transparent',
    },
  }
}

/** Size of the cancel / payment buttons under the sale cart. */
export const cartFooterBtnSx = {
  borderRadius: '12px',
  py: 1,
  textTransform: 'none' as const,
  fontWeight: 700,
  fontSize: '0.83rem',
  whiteSpace: 'nowrap' as const,
  minWidth: 0,
  boxShadow: 'none',
  backgroundColor: 'transparent',
  '& .MuiCircularProgress-root': { color: 'currentColor' },
}

/** Info cards of the shift on the sale screen (start date, initial balance, expenses). */
export const shiftInfoCardSx = {
  p: '10px',
  borderRadius: '12px',
  backgroundColor: 'var(--color-overlay)',
  border: '1px solid var(--color-line)',
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column' as const,
  gap: '4px',
}

export const shiftInfoLabelSx = {
  color: 'var(--color-secondary)',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.06em',
  fontSize: 11,
  fontWeight: 700,
  whiteSpace: 'nowrap' as const,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
}

export const shiftInfoValueSx = {
  color: 'var(--color-default)',
  fontSize: '0.85rem',
  fontWeight: 700,
}

export const drawerPaperSx = {
  backgroundColor: 'var(--color-surface)',
  color: 'var(--color-default)',
  borderLeft: '1px solid var(--color-line)',
  boxShadow: '-18px 0 44px rgba(0, 0, 0, 0.22)',
}

export const drawerBackdropSx = {
  backgroundColor: 'rgba(15, 23, 42, 0.35)',
  backdropFilter: 'blur(2px)',
}

export const drawerStickyHeaderSx = {
  position: 'sticky',
  top: 0,
  zIndex: 2,
  backgroundColor: 'var(--color-surface)',
  borderBottom: '1px solid var(--color-line)',
}

export const modalBoxSx = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '95vw', sm: 600 },
  bgcolor: 'var(--color-surface)',
  color: 'var(--color-default)',
  boxShadow: 24,
  p: { xs: 2, sm: 4 },
  borderRadius: 2,
  border: '1px solid var(--color-line)',
  maxHeight: '90vh',
  overflowY: 'auto',
  outline: 'none',
}

export const mutedTextSx = { color: 'var(--color-secondary)' }

/** Selected pill of the status filter (Todos, Válido, Anulado). */
export const infoToggleSelectedSx = {
  backgroundColor: 'var(--color-info-bg) !important',
  color: 'var(--color-info-text) !important',
  borderColor: 'var(--color-info-border) !important',
}

export const underlineTabsSx = {
  borderBottom: '1px solid var(--color-line)',
  '& .MuiTab-root': {
    color: 'var(--color-secondary)',
    textTransform: 'none',
    borderRadius: '10px 10px 0 0',
    minHeight: 44,
  },
  '& .Mui-selected': { color: 'var(--color-brand) !important', fontWeight: 700 },
  '& .MuiTabs-indicator': { height: 3, borderRadius: 999, backgroundColor: 'var(--color-brand)' },
}
