import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Button, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import type { User, UserTrashedFilter } from '../models/user'
import { userService } from '../services/user.service'
import { useUsers } from '../hooks/useUsers'
import { useAuthStore } from '../store/auth'
import { ROLE_ADMIN, ROLE_SELLER } from '../constants/roles'
import { getRoleLabel } from '../utils/roleLabel'
import { errorCode, errorStatus } from '../utils/apiError'
import { brandFilledBtnSx } from '../constants/styleComponents'
import { ConfirmDialog } from '../components/shared/ConfirmDialog'
import { UserFormModal } from '../components/users/UserFormModal'
import { UserList } from '../components/users/UserList'

/** Shows the empty option (Todos, Activos) instead of leaving the label inside the field. */
const emptySelectSlotProps = { inputLabel: { shrink: true }, select: { displayEmpty: true } }

/** `undefined`: closed; `null`: creating; a user: editing it. */
type Editing = User | null | undefined

export const UsersPage = () => {
  const { t } = useTranslation()
  const authUserId = useAuthStore((state) => state.user.id)
  const list = useUsers()
  const { filters, changeFilter, reload } = list
  const [editing, setEditing] = useState<Editing>(undefined)
  const [toggling, setToggling] = useState<User | null>(null)
  const [saving, setSaving] = useState(false)

  const closeForm = useCallback(() => setEditing(undefined), [])

  const confirmToggle = async () => {
    if (!toggling) return
    const restoring = Boolean(toggling.deletedAt)
    setSaving(true)
    try {
      if (restoring) await userService.restore(toggling.id)
      else await userService.deactivate(toggling.id)
      toast.success(t(restoring ? 'users.restored' : 'users.deactivated', { name: toggling.name }))
      setToggling(null)
      reload()
    } catch (error) {
      if (errorCode(error) === 'USER_HAS_OPEN_SHIFT') toast.error(t('users.hasOpenShift'))
      else if (errorStatus(error) === 409) {
        // Someone else already did it: the list is just stale.
        toast.info(t('users.alreadyChanged'))
        setToggling(null)
        reload()
      } else toast.error(t(restoring ? 'users.restoreError' : 'users.deactivateError'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-3 sm:p-5 lg:p-8 flex flex-col gap-3 sm:gap-4">
      <Typography component="h1" variant="h5" fontWeight={800}>
        {t('users.title')}
      </Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setEditing(null)}
          sx={{ ...brandFilledBtnSx, height: 40, flexShrink: 0, px: 2.5 }}
        >
          {t('users.create')}
        </Button>
        <TextField
          size="small"
          placeholder={t('users.search')}
          value={filters.search}
          onChange={(e) => changeFilter('search', e.target.value)}
          sx={{ flex: { md: 1 }, maxWidth: { md: 360 } }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
          fullWidth
        />
        <Stack direction="row" spacing={1.5} sx={{ width: { xs: '100%', md: 'auto' } }}>
          <TextField
            select
            size="small"
            label={t('users.columns.role')}
            value={filters.role}
            onChange={(e) => changeFilter('role', e.target.value)}
            sx={{ flex: 1, minWidth: { md: 150 } }}
            slotProps={emptySelectSlotProps}
          >
            <MenuItem value="">{t('users.allRoles')}</MenuItem>
            {[ROLE_ADMIN, ROLE_SELLER].map((role) => (
              <MenuItem key={role} value={role}>
                {getRoleLabel(t, role)}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label={t('users.columns.status')}
            value={filters.trashed}
            onChange={(e) => changeFilter('trashed', e.target.value as UserTrashedFilter)}
            sx={{ flex: 1, minWidth: { md: 150 } }}
            slotProps={emptySelectSlotProps}
          >
            <MenuItem value="">{t('users.filterActive')}</MenuItem>
            <MenuItem value="only">{t('users.filterInactive')}</MenuItem>
            <MenuItem value="with">{t('users.filterAll')}</MenuItem>
          </TextField>
        </Stack>
      </Stack>

      <UserList
        users={list.users}
        total={list.total}
        loading={list.loading}
        page={list.page}
        rowsPerPage={list.rowsPerPage}
        authUserId={authUserId}
        onPageChange={list.setPage}
        onRowsPerPageChange={list.changeRowsPerPage}
        onEdit={(user) => setEditing(user)}
        onToggleActive={setToggling}
      />

      {editing !== undefined && (
        <UserFormModal
          key={editing?.id ?? 'new'}
          userId={editing?.id ?? null}
          isSelf={editing?.id === authUserId}
          onClose={closeForm}
          onSaved={reload}
        />
      )}

      <ConfirmDialog
        open={toggling !== null}
        title={t(toggling?.deletedAt ? 'users.restoreTitle' : 'users.deactivateTitle')}
        message={t(toggling?.deletedAt ? 'users.restoreMessage' : 'users.deactivateMessage', { name: toggling?.name })}
        confirmText={t(toggling?.deletedAt ? 'users.restore' : 'users.deactivate')}
        tone={toggling?.deletedAt ? 'brand' : 'error'}
        loading={saving}
        onClose={() => setToggling(null)}
        onConfirm={confirmToggle}
      />
    </div>
  )
}
