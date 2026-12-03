import type { ReactNode } from 'react'
import { IconButton, Tooltip } from '@mui/material'
import VisibilityIcon from '@mui/icons-material/Visibility'
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import EditIcon from '@mui/icons-material/Edit'
import RestoreIcon from '@mui/icons-material/Restore'

interface ActionIconProps {
  icon: ReactNode
  tooltip: string
  onClick: () => void
  disabled?: boolean
  toneClass: string
}

/** Small square icon button of the lists, coloured by `toneClass`. */
export const ActionIcon = ({ icon, tooltip, onClick, disabled = false, toneClass }: ActionIconProps) => (
  <div className={`action-icon-wrap ${disabled ? 'cursor-not-allowed border-line-strong bg-overlay text-muted' : toneClass}`}>
    <Tooltip title={tooltip}>
      <span>
        <IconButton onClick={onClick} disabled={disabled} aria-label={tooltip} disableRipple sx={{ color: 'inherit', borderRadius: 3, p: '6px' }}>
          {icon}
        </IconButton>
      </span>
    </Tooltip>
  </div>
)

const SHOW_TONE =
  'border-violet-200 bg-violet-50 text-violet-600 hover:bg-violet-100 dark:border-violet-900/70 dark:bg-violet-950/40 dark:text-violet-300 dark:hover:bg-violet-900/40'
const VOID_TONE =
  'border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-100 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/40'
const EDIT_TONE =
  'border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:border-blue-900/70 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-900/40'
const RESTORE_TONE =
  'border-green-200 bg-green-50 text-green-600 hover:bg-green-100 dark:border-green-900/70 dark:bg-green-950/40 dark:text-green-300 dark:hover:bg-green-900/40'
const DELETE_TONE =
  'border-red-200 bg-red-50 text-red-600 hover:bg-red-100 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-900/40'

export const ShowActionIcon = (props: Omit<ActionIconProps, 'icon' | 'toneClass'>) => (
  <ActionIcon {...props} icon={<VisibilityIcon fontSize="small" />} toneClass={SHOW_TONE} />
)

export const VoidActionIcon = (props: Omit<ActionIconProps, 'icon' | 'toneClass'>) => (
  <ActionIcon {...props} icon={<RemoveCircleIcon fontSize="small" />} toneClass={VOID_TONE} />
)

export const DeleteActionIcon = (props: Omit<ActionIconProps, 'icon' | 'toneClass'>) => (
  <ActionIcon {...props} icon={<DeleteOutlineIcon fontSize="small" />} toneClass={DELETE_TONE} />
)

export const EditActionIcon = (props: Omit<ActionIconProps, 'icon' | 'toneClass'>) => (
  <ActionIcon {...props} icon={<EditIcon fontSize="small" />} toneClass={EDIT_TONE} />
)

export const RestoreActionIcon = (props: Omit<ActionIconProps, 'icon' | 'toneClass'>) => (
  <ActionIcon {...props} icon={<RestoreIcon fontSize="small" />} toneClass={RESTORE_TONE} />
)
