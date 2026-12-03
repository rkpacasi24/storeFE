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
}

/** The gym's standard modal: blurred backdrop, close button at the top right and a centred title. */
export const ModalStandard = ({ isOpen, onClose, title, children, width, padding, titleAlign = 'center' }: ModalStandardProps) => (
  <Modal
    open={isOpen}
    onClose={onClose}
    slotProps={{ backdrop: { sx: { backgroundColor: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(3px)' } } }}
  >
    <Box
      sx={{
        ...modalBoxSx,
        ...(width && { width: { xs: '95vw', sm: `min(${width}px, 95vw)` } }),
        ...(padding !== undefined && { p: { xs: 2, sm: padding } }),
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
      <Typography
        variant="h6"
        component="h2"
        sx={{ fontWeight: 'bold', textAlign: titleAlign, color: 'inherit', px: 5, mb: 2 }}
      >
        {title}
      </Typography>
      {children}
    </Box>
  </Modal>
)
