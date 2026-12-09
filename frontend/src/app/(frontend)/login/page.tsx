import Link from 'next/link'
import { AuthForm } from '@/components/AuthForm'
import { PortalMark } from '@/components/PortalMark'

export default function LoginPage() {
  return <AuthShell eyebrow="Authorised personnel only" title="Welcome back" intro="Sign in to access the incident response workspace."><AuthForm mode="login" /></AuthShell>
}

export function AuthShell({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen bg-[#07111f] text-slate-200 lg:grid-cols-[.9fr_1.1fr]">
      <section className="relative hidden overflow-hidden border-r border-white/8 p-12 lg:flex lg:flex-col">
        <div className="grid-lines absolute inset-0 opacity-35" /><div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_35%,rgba(52,211,153,.12),transparent_32%)]" />
        <Link className="relative z-10" href="/"><PortalMark /></Link>
        <div className="relative z-10 my-auto max-w-lg"><p className="text-xs font-semibold uppercase tracking-[.2em] text-emerald-300">Confidential by design</p><h2 className="font-display mt-5 text-5xl font-semibold leading-tight tracking-[-.04em] text-white">Your report can stop the next incident.</h2><p className="mt-6 leading-7 text-slate-400">Prompt, factual reporting gives the response team the time and evidence needed to limit harm.</p></div>
        <p className="relative z-10 text-xs leading-5 text-slate-600">If there is an immediate threat to life or safety, contact emergency services before using this portal.</p>
      </section>
      <section className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <Link className="mb-12 inline-block lg:hidden" href="/"><PortalMark /></Link>
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-emerald-300">{eyebrow}</p>
          <h1 className="font-display mt-4 text-4xl font-semibold tracking-tight text-white">{title}</h1>
          <p className="mt-3 mb-9 text-sm leading-6 text-slate-500">{intro}</p>
          {children}
          <div className="mt-9 flex items-center gap-3 border-t border-white/8 pt-6 text-xs text-slate-600"><span className="grid size-7 place-items-center rounded-full border border-white/10">✓</span><span>Rate limiting and temporary lockout protect account access.</span></div>
        </div>
      </section>
    </main>
  )
}
