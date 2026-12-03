import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import AppRouter from './routes/AppRouter'
import { I18nextProvider } from 'react-i18next'
import { i18n } from './i18n/i18nConfig'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import ThemeSync from './components/shared/ThemeSync'
import AppThemeProvider from './components/shared/AppThemeProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <I18nextProvider i18n={i18n}>
        <ThemeSync />
        <AppThemeProvider>
          <AppRouter />
        </AppThemeProvider>
        <ToastContainer position="bottom-right" theme="auto" />
      </I18nextProvider>
    </BrowserRouter>
  </StrictMode>
)
