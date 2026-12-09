
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

type ActiveNavLinkProps = {
    href: string
    children: ReactNode
}

export function ActiveNavLink({ href, children }: ActiveNavLinkProps) {
    const pathname = usePathname()
    const isActive = pathname === href

    return (
        <Link
            href={href}
            aria-current={isActive ? 'page' : undefined}
            className={
                isActive
                    ? 'text-white transition'
                    : 'text-slate-400 transition hover:text-white'
            }
        >
            {children}
        </Link>
    )
}
