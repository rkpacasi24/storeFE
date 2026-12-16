import type { ReactNode } from 'react'
import { Box, IconButton, Modal, Typography } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import { modalBoxSx } from '../../constants/styleComponents'

interface ModalStandardProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: ReactNode
  /** Width from `sm` up; phones always take 95vw. */
  width?: number
  padding?: number
  titleAlign?: 'center' | 'left'
  /** On a phone the modal takes the whole screen. */
  fullScreenOnMobile?: boolean
  /** Stays at the bottom while the content above it scrolls. */
  footer?: ReactNode
}

const fullScreenOnMobileSx = {
  top: { xs: 0, sm: '50%' },
  left: { xs: 0, sm: '50%' },
  transform: { xs: 'none', sm: 'translate(-50%, -50%)' },
  height: { xs: '100dvh', sm: 'auto' },
  maxHeight: { xs: '100dvh', sm: '90vh' },
  borderRadius: { xs: 0, sm: 2 },
  borderWidth: { xs: 0, sm: 1 },
}

const withFooterSx = { display: 'flex', flexDirection: 'column', overflowY: 'hidden' } as const

/** The gym's standard modal: blurred backdrop, close button at the top right and a centred title. */
export const ModalStandard = ({
  isOpen,
  onClose,
  title,
  children,
  width,
  padding,
  titleAlign = 'center',
  fullScreenOnMobile,
  footer,
}: ModalStandardProps) => (
  <Modal open={isOpen} onClose={onClose} slotProps={{ backdrop: { sx: { backgroundColor: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(3px)' } } }}>
    <Box
      sx={{
        ...modalBoxSx,
        ...(width && { width: { xs: '95vw', sm: `min(${width}px, 95vw)` } }),
        ...(padding !== undefined && { p: { xs: 2, sm: padding } }),
        ...(fullScreenOnMobile && { ...fullScreenOnMobileSx, width: { xs: '100vw', sm: `min(${width ?? 600}px, 95vw)` } }),
        ...(footer !== undefined && withFooterSx),
      }}
    >
      <IconButton
        onClick={onClose}
        aria-label="Cerrar"
        sx={{
          position: 'absolute',
          top: 8,
          right: 8,
          color: 'var(--color-secondary)',
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-line)',
          '&:hover': { backgroundColor: 'var(--color-raised)' },
        }}
      >
        <CloseIcon />
      </IconButton>
      <Typography variant="h6" component="h2" sx={{ fontWeight: 'bold', textAlign: titleAlign, color: 'inherit', px: 5, mb: 2 }}>
        {title}
      </Typography>
      {footer === undefined ? (
        children
      ) : (
        <>
          <Box sx={{ flex: '1 1 auto', minHeight: 0, overflowY: 'auto' }}>{children}</Box>
          <Box sx={{ pt: 1.5, mt: 1, borderTop: '1px solid var(--color-line)' }}>{footer}</Box>
        </>
      )}
    </Box>
  </Modal>
)
