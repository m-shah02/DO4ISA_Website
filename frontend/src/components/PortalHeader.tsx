
import Link from 'next/link'
import type { ReactNode } from 'react'
import { logoutAction } from '@/app/(frontend)/actions'
import { PortalMark } from './PortalMark'
import { ActiveNavLink } from './ActiveNavLink'

export function PortalHeader({
                               name,
                               actions,
                             }: {
  name: string
  actions?: ReactNode
}) {
  return (
      <header className="border-b border-white/8 bg-[#07111f]/90 backdrop-blur-xl">
        <div className="mx-auto grid min-h-20 max-w-7xl grid-cols-1 items-center gap-4 px-6 py-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-6 lg:py-0">
          {/* Left: Branding */}
          <div className="flex justify-center lg:justify-start">
            <Link href="/dashboard" aria-label="CIRNET dashboard">
              <PortalMark />
            </Link>
          </div>

          {/* Centre: Navigation */}
          <nav className="flex flex-wrap items-center justify-center gap-6 text-sm">
            <ActiveNavLink href="/dashboard">
              Incident feed
            </ActiveNavLink>
            <ActiveNavLink href="/report">
              Submit report
            </ActiveNavLink>
            <ActiveNavLink href="/security">
              Assurance
            </ActiveNavLink>
          </nav>

          {/* Right: Actions and account */}
          <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-end">
            {actions}

            <span className="text-sm text-slate-400">
            {name}
          </span>

            <form action={logoutAction}>
              <button
                  className="rounded-full border border-white/12 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-white/25 hover:bg-white/5"
                  type="submit"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
  )
}
