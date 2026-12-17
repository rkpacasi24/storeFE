import { Navigate, Route, Routes } from 'react-router'
import NotFoundPage from '../pages/errors/NotFoundPage'
import UnauthorizedPage from '../pages/errors/UnauthorizedPage'
import { PublicRoute } from './PublicRoute'
import { LoginPage } from '../pages/LoginPage'
import AuthLayout from '../layouts/AuthLayout'
import PrivateRoute from './PrivateRoute'
import { HomePage } from '../pages/HomePage'
import { ChangePasswordPage } from '../pages/ChangePasswordPage'
import { CashRegisterPage } from '../pages/CashRegisterPage'
import { UsersPage } from '../pages/UsersPage'
import { ProductsPage } from '../pages/ProductsPage'
import { PurchasesPage } from '../pages/PurchasesPage'
import { ReportsPage } from '../pages/ReportsPage'
import { CategoriesPage } from '../pages/CategoriesPage'
import { CompaniesPage } from '../pages/CompaniesPage'
import { SuppliersPage } from '../pages/SuppliersPage'
import DashboardLayout from '../layouts/DashboardLayout'
import { ROLE_ADMIN, ROLE_SELLER } from '../constants/roles'
import { ROUTES } from '../constants/routes'
import { useSessionCheck } from '../hooks/useSessionCheck'

function AppRouter() {
  useSessionCheck()

  return (
    <Routes>
      <Route path="/" element={<Navigate to={ROUTES.LOGIN} replace />} />

      <Route
        path={ROUTES.LOGIN}
        element={
          <PublicRoute>
            <AuthLayout />
          </PublicRoute>
        }
      >
        <Route index element={<LoginPage />} />
      </Route>

      <Route
        path={ROUTES.HOME}
        element={
          <PrivateRoute allowedRoles={[ROLE_ADMIN, ROLE_SELLER]}>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<HomePage />} />
      </Route>

      <Route
        path={ROUTES.CASH_REGISTER}
        element={
          <PrivateRoute allowedRoles={[ROLE_ADMIN, ROLE_SELLER]}>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<CashRegisterPage />} />
      </Route>

      <Route
        path={ROUTES.PRODUCTS}
        element={
          <PrivateRoute allowedRoles={[ROLE_ADMIN]}>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<ProductsPage />} />
      </Route>

      <Route
        path={ROUTES.PURCHASES}
        element={
          <PrivateRoute allowedRoles={[ROLE_ADMIN]}>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<PurchasesPage />} />
      </Route>

      <Route
        path={ROUTES.REPORTS}
        element={
          <PrivateRoute allowedRoles={[ROLE_ADMIN]}>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<ReportsPage />} />
      </Route>

      <Route
        path={ROUTES.CATEGORIES}
        element={
          <PrivateRoute allowedRoles={[ROLE_ADMIN]}>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<CategoriesPage />} />
      </Route>

      <Route
        path={ROUTES.COMPANIES}
        element={
          <PrivateRoute allowedRoles={[ROLE_ADMIN]}>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<CompaniesPage />} />
      </Route>

      <Route
        path={ROUTES.SUPPLIERS}
        element={
          <PrivateRoute allowedRoles={[ROLE_ADMIN]}>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<SuppliersPage />} />
      </Route>

      <Route
        path={ROUTES.USERS}
        element={
          <PrivateRoute allowedRoles={[ROLE_ADMIN]}>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<UsersPage />} />
      </Route>

      <Route
        path={ROUTES.CHANGE_PASSWORD}
        element={
          <PrivateRoute allowedRoles={[ROLE_ADMIN, ROLE_SELLER]}>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<ChangePasswordPage />} />
      </Route>

      <Route path={ROUTES.FORBIDDEN} element={<UnauthorizedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default AppRouter
