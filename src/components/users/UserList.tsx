import { useTranslation } from 'react-i18next'
import { Box, Chip, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Typography } from '@mui/material'
import type { User } from '../../models/user'
import { getRoleLabel } from '../../utils/roleLabel'
import { EditActionIcon, RestoreActionIcon, VoidActionIcon } from '../shared/ActionIcon'
import { TruncatedText } from '../shared/TruncatedText'
import UserAvatar from '../shared/UserAvatar'

interface UserListProps {
  users: User[]
  total: number
  loading: boolean
  page: number
  rowsPerPage: number
  authUserId: string
  onPageChange: (page: number) => void
  onRowsPerPageChange: (rows: number) => void
  onEdit: (user: User) => void
  onToggleActive: (user: User) => void
}

const StatusChip = ({ user }: { user: User }) => {
  const { t } = useTranslation()
  const active = !user.deletedAt
  const accent = active ? 'var(--color-success-text)' : 'var(--color-error-text)'
  return (
    <Chip
      size="small"
      label={t(active ? 'users.active' : 'users.inactive')}
      sx={{
        height: 22,
        fontSize: 11,
        fontWeight: 700,
        borderRadius: 999,
        color: accent,
        backgroundColor: `color-mix(in srgb, ${accent} 14%, transparent)`,
      }}
    />
  )
}

const Actions = ({ user, isSelf, onEdit, onToggleActive }: { user: User; isSelf: boolean; onEdit: () => void; onToggleActive: () => void }) => {
  const { t } = useTranslation()
  return (
    <Stack direction="row" spacing={1} justifyContent="center">
      {/* The backend refuses to edit an inactive user: it is reactivated first. */}
      <EditActionIcon onClick={onEdit} tooltip={user.deletedAt ? t('users.editInactive') : t('users.edit')} disabled={Boolean(user.deletedAt)} />
      {user.deletedAt ? (
        <RestoreActionIcon onClick={onToggleActive} tooltip={t('users.restore')} />
      ) : (
        <VoidActionIcon onClick={onToggleActive} tooltip={isSelf ? t('users.selfDeactivate') : t('users.deactivate')} disabled={isSelf} />
      )}
    </Stack>
  )
}

/** Users as a table from `md` up and as cards on phones, sharing pagination and actions. */
export const UserList = ({
  users,
  total,
  loading,
  page,
  rowsPerPage,
  authUserId,
  onPageChange,
  onRowsPerPageChange,
  onEdit,
  onToggleActive,
}: UserListProps) => {
  const { t } = useTranslation()
  const isSelf = (user: User) => user.id === authUserId

  const message = loading ? t('cashRegister.loading') : users.length === 0 ? t('users.empty') : null

  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 4,
        borderColor: 'var(--color-line)',
        overflow: 'hidden',
        background: 'var(--color-surface)',
        color: 'var(--color-default)',
      }}
    >
      {/* Desktop and tablet: table. */}
      <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
        <Table size="medium" aria-label={t('users.title')}>
          <TableHead>
            <TableRow>
              {['name', 'email', 'role', 'status', 'actions'].map((column) => (
                <TableCell
                  key={column}
                  sx={{ fontWeight: 700, color: 'var(--color-secondary)', textAlign: column === 'name' || column === 'email' ? 'left' : 'center' }}
                >
                  {t(`users.columns.${column}`)}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {message ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'var(--color-secondary)' }}>
                  {message}
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id} hover sx={{ opacity: user.deletedAt ? 0.65 : 1 }}>
                  <TableCell sx={{ maxWidth: 260 }}>
                    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
                      <UserAvatar name={user.name} />
                      <Typography component="div" fontWeight={600} sx={{ minWidth: 0, fontSize: '0.9rem' }}>
                        <TruncatedText text={user.name ?? ''} />
                      </Typography>
                      {isSelf(user) && <Chip size="small" label={t('users.you')} sx={{ height: 20, fontSize: 10 }} />}
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ maxWidth: 280, color: 'var(--color-secondary)' }}>
                    <TruncatedText text={user.email ?? ''} />
                  </TableCell>
                  <TableCell align="center">{getRoleLabel(t, user.role)}</TableCell>
                  <TableCell align="center">
                    <StatusChip user={user} />
                  </TableCell>
                  <TableCell>
                    <Actions user={user} isSelf={isSelf(user)} onEdit={() => onEdit(user)} onToggleActive={() => onToggleActive(user)} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Phones: one card per user. */}
      <Stack spacing={1} sx={{ display: { xs: 'flex', md: 'none' }, p: 1.5 }}>
        {message ? (
          <Typography align="center" sx={{ py: 6, color: 'var(--color-secondary)' }}>
            {message}
          </Typography>
        ) : (
          users.map((user) => (
            <Box
              key={user.id}
              sx={{
                p: 1.5,
                borderRadius: 3,
                border: '1px solid var(--color-line)',
                backgroundColor: 'var(--color-overlay)',
                opacity: user.deletedAt ? 0.7 : 1,
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
                <UserAvatar name={user.name} />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
                    <Typography component="div" fontWeight={700} sx={{ minWidth: 0, fontSize: '0.95rem' }}>
                      <TruncatedText text={user.name ?? ''} />
                    </Typography>
                    {isSelf(user) && <Chip size="small" label={t('users.you')} sx={{ height: 20, fontSize: 10, flexShrink: 0 }} />}
                  </Stack>
                  <Typography component="div" variant="body2" sx={{ color: 'var(--color-secondary)', minWidth: 0 }}>
                    <TruncatedText text={user.email ?? ''} />
                  </Typography>
                </Box>
              </Stack>
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mt: 1.5 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="body2" fontWeight={600}>
                    {getRoleLabel(t, user.role)}
                  </Typography>
                  <StatusChip user={user} />
                </Stack>
                <Actions user={user} isSelf={isSelf(user)} onEdit={() => onEdit(user)} onToggleActive={() => onToggleActive(user)} />
              </Stack>
            </Box>
          ))
        )}
      </Stack>

      <Box sx={{ borderTop: '1px solid var(--color-line)' }}>
        <TablePagination
          component="div"
          count={total}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={(_, next) => onPageChange(next)}
          onRowsPerPageChange={(event) => onRowsPerPageChange(parseInt(event.target.value, 10))}
          rowsPerPageOptions={[10, 25, 50]}
          labelRowsPerPage={t('cashRegister.history.rows')}
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} ${t('cashRegister.history.of')} ${count}`}
          sx={{ '& .MuiToolbar-root': { px: 2, flexWrap: 'wrap' } }}
        />
      </Box>
    </Paper>
  )
}
