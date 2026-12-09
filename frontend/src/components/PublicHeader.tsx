
import Link from 'next/link'
import { appAuth } from '@/lib/app-auth'
import { logoutAction } from '@/app/(frontend)/actions'
import { PortalMark } from './PortalMark'
import { ActiveNavLink } from './ActiveNavLink'

export async function PublicHeader() {
  const user = await appAuth.currentUser()

  if (user) {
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

            {/* Right: Account */}
            <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-end">
            <span className="text-sm text-slate-400">
              {user.name}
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

  return (
      <header className="relative z-20 border-b border-white/8 bg-[#07111f]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
          <Link href="/" aria-label="CIRNET home">
            <PortalMark />
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
            <Link className="transition hover:text-white" href="/#process">
              Response process
            </Link>
            <Link className="transition hover:text-white" href="/security">
              Security assurance
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
                className="hidden text-sm font-medium text-slate-300 hover:text-white sm:block"
                href="/login"
            >
              Sign in
            </Link>

            <Link
                className="rounded-full bg-emerald-300 px-5 py-2.5 text-sm font-semibold text-[#07111f] transition hover:bg-emerald-200"
                href="/register"
            >
              Create account
            </Link>
          </div>
        </div>
      </header>
  )
}
