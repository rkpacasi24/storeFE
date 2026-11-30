import type { ReactNode } from 'react'
import { Paper } from '@mui/material'

interface AuthCardProps {
  title: string
  subtitle?: string
  children: ReactNode
}

/** Centered card shared by the authentication screens (login, password change,
 *  recovery): they all open with the same title block over the same surface. */
export const AuthCard = ({ title, subtitle, children }: AuthCardProps) => (
  <div className="grid min-h-screen place-items-center bg-white p-6">
    <Paper
      component="main"
      elevation={0}
      className="w-full max-w-[500px] rounded-[24px] px-6 pt-[38px] pb-[34px] sm:rounded-[32px] sm:px-10 sm:pt-[50px] sm:pb-[42px]"
      sx={{ boxShadow: '0 22px 55px rgba(25, 34, 64, 0.09)' }}
    >
      <header className="mb-[34px] flex flex-col gap-1.5">
        <h1 className="text-[30px] font-extrabold leading-[1.1] tracking-[-0.8px] text-[#111a42] sm:text-[34px]">
          {title}
        </h1>
        {subtitle && <p className="text-sm text-[#2d3557]">{subtitle}</p>}
      </header>

      {children}
    </Paper>
  </div>
)
