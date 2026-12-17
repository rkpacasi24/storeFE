import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Button, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import type { Company, CompanyTrashedFilter } from '../models/company'
import { companyService } from '../services/company.service'
import { useCompanies } from '../hooks/useCompanies'
import { errorStatus } from '../utils/apiError'
import { brandFilledBtnSx } from '../constants/styleComponents'
import { ConfirmDialog } from '../components/shared/ConfirmDialog'
import { CompanyFormModal } from '../components/companies/CompanyFormModal'
import { CompanyList } from '../components/companies/CompanyList'

const emptySelectSlotProps = { inputLabel: { shrink: true }, select: { displayEmpty: true } }

/** `undefined`: closed; `null`: creating; a company: editing it. */
type Editing = Company | null | undefined

export const CompaniesPage = () => {
  const { t } = useTranslation()
  const list = useCompanies()
  const { filters, changeFilter, reload } = list
  const [editing, setEditing] = useState<Editing>(undefined)
  const [toggling, setToggling] = useState<Company | null>(null)
  const [saving, setSaving] = useState(false)

  const closeForm = useCallback(() => setEditing(undefined), [])

  const confirmToggle = async () => {
    if (!toggling) return
    const restoring = Boolean(toggling.deleted_at)
    setSaving(true)
    try {
      if (restoring) await companyService.restore(toggling.id)
      else await companyService.deactivate(toggling.id)
      toast.success(t(restoring ? 'companies.restored' : 'companies.deactivated', { name: toggling.name }))
      setToggling(null)
      reload()
    } catch (error) {
      if (errorStatus(error) === 409) {
        toast.info(t('companies.alreadyChanged'))
        setToggling(null)
        reload()
      } else toast.error(t(restoring ? 'companies.restoreError' : 'companies.deactivateError'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-3 sm:p-5 lg:p-8 flex flex-col gap-3 sm:gap-4">
      <Typography component="h1" variant="h5" fontWeight={800}>
        {t('companies.title')}
      </Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setEditing(null)}
          sx={{ ...brandFilledBtnSx, height: 40, flexShrink: 0, px: 2.5 }}
        >
          {t('companies.create')}
        </Button>
        <TextField
          size="small"
          placeholder={t('companies.search')}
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
        <TextField
          select
          size="small"
          label={t('companies.columns.status')}
          value={filters.trashed}
          onChange={(e) => changeFilter('trashed', e.target.value as CompanyTrashedFilter)}
          sx={{ width: { xs: '100%', md: 170 } }}
          slotProps={emptySelectSlotProps}
        >
          <MenuItem value="">{t('companies.filterActive')}</MenuItem>
          <MenuItem value="only">{t('companies.filterInactive')}</MenuItem>
          <MenuItem value="with">{t('companies.filterAll')}</MenuItem>
        </TextField>
      </Stack>

      <CompanyList
        companies={list.companies}
        total={list.total}
        loading={list.loading}
        page={list.page}
        rowsPerPage={list.rowsPerPage}
        onPageChange={list.setPage}
        onRowsPerPageChange={list.changeRowsPerPage}
        onEdit={(company) => setEditing(company)}
        onToggleActive={setToggling}
      />

      {editing !== undefined && <CompanyFormModal key={editing?.id ?? 'new'} companyId={editing?.id ?? null} onClose={closeForm} onSaved={reload} />}

      <ConfirmDialog
        open={toggling !== null}
        title={t(toggling?.deleted_at ? 'companies.restoreTitle' : 'companies.deactivateTitle')}
        message={t(toggling?.deleted_at ? 'companies.restoreMessage' : 'companies.deactivateMessage', { name: toggling?.name })}
        confirmText={t(toggling?.deleted_at ? 'companies.restore' : 'companies.deactivate')}
        tone={toggling?.deleted_at ? 'brand' : 'error'}
        loading={saving}
        onClose={() => setToggling(null)}
        onConfirm={confirmToggle}
      />
    </div>
  )
}
