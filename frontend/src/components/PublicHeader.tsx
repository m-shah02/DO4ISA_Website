import Link from 'next/link'
import { PortalMark } from './PortalMark'

export function PublicHeader() {
  return (
    <header className="relative z-20 border-b border-white/8 bg-[#07111f]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
        <Link href="/" aria-label="Northstar CSIRT home">
          <PortalMark />
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
          <Link className="transition hover:text-white" href="/#process">Response process</Link>
          <Link className="transition hover:text-white" href="/security">Security assurance</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link className="hidden text-sm font-medium text-slate-300 hover:text-white sm:block" href="/login">Sign in</Link>
          <Link className="rounded-full bg-emerald-300 px-5 py-2.5 text-sm font-semibold text-[#07111f] transition hover:bg-emerald-200" href="/register">
            Create account
          </Link>
        </div>
      </div>
    </header>
  )
}
