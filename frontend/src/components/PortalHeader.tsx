import Link from 'next/link'
import type { ReactNode } from 'react'
import { logoutAction } from '@/app/(frontend)/actions'
import { PortalMark } from './PortalMark'

export function PortalHeader({ name, actions }: { name: string; actions?: ReactNode }) {
  return (
    <header className="border-b border-white/8 bg-[#07111f]/90 backdrop-blur-xl">
      <div className="mx-auto flex min-h-20 max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4 lg:px-10">
        <Link href="/dashboard"><PortalMark /></Link>
        <nav className="order-3 flex w-full items-center gap-6 text-sm text-slate-400 md:order-2 md:w-auto">
          <Link className="text-white" href="/dashboard">Incident feed</Link>
          <Link className="hover:text-white" href="/report">Submit report</Link>
          <Link className="hover:text-white" href="/security">Assurance</Link>
        </nav>
        <div className="order-2 flex items-center gap-3 md:order-3">
          {actions}
          <span className="hidden text-sm text-slate-400 lg:block">{name}</span>
          <form action={logoutAction}>
            <button className="rounded-full border border-white/12 px-4 py-2 text-sm font-medium text-slate-200 hover:border-white/25 hover:bg-white/5" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  )
}
