import { Outlet } from 'react-router'
import { useAuthStore } from '../store/auth'
import { useNavigate } from 'react-router'
import { AppBar, Toolbar, Button, Container } from '@mui/material'
import { ROUTES } from '../constants/routes'

function DashboardLayout() {
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()

  const handleLogout = async () => {
    /* Awaited so the token and the timer are gone before the route changes:
       otherwise the guard could still read a live session. */
    await logout()
    navigate(ROUTES.LOGIN)
  }

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <div className="flex-1">
            <h1 className="text-white text-xl font-bold">StoreFE</h1>
          </div>
          <Button color="inherit" onClick={handleLogout} size="small">
            Sign out
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ minHeight: 0 }}>
        <Outlet />
      </Container>
    </>
  )
}

export default DashboardLayout
