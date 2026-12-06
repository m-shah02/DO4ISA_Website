import Link from 'next/link'
import { PublicHeader } from '@/components/PublicHeader'

const controls = [
  ['A.5.24', 'Incident management planning'],
  ['A.5.25', 'Assessment of security events'],
  ['A.5.26', 'Response to information security incidents'],
  ['A.5.27', 'Learning from incidents'],
]

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#07111f] text-slate-200">
      <PublicHeader />
      <section className="relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_30%,rgba(52,211,153,.11),transparent_28%),radial-gradient(circle_at_15%_70%,rgba(56,189,248,.07),transparent_25%)]" />
        <div className="grid-lines absolute inset-0 opacity-30" />
        <div className="relative mx-auto grid min-h-[720px] max-w-7xl items-center gap-16 px-6 py-20 lg:grid-cols-[1.05fr_.95fr] lg:px-10">
          <div className="max-w-3xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/8 px-3.5 py-2 text-xs font-semibold uppercase tracking-[.16em] text-emerald-300">
              <span className="size-1.5 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(52,211,153,.9)]" /> Secure reporting channel
            </div>
            <h1 className="font-display text-5xl font-semibold leading-[1.04] tracking-[-.045em] text-white sm:text-6xl lg:text-7xl">
              Report early.<br /><span className="text-slate-500">Respond with confidence.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-400">
              A protected workspace for Northstar staff to report cyber events, preserve evidence and coordinate a measured response.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link className="rounded-full bg-emerald-300 px-6 py-3.5 text-sm font-bold text-[#07111f] transition hover:bg-emerald-200" href="/report">Report an incident</Link>
              <Link className="rounded-full border border-white/12 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/5" href="/security">Review security case</Link>
            </div>
            <div className="mt-14 flex flex-wrap gap-x-8 gap-y-4 text-xs font-medium uppercase tracking-[.14em] text-slate-600">
              <span>Encrypted sessions</span><span>Least privilege</span><span>Versioned records</span>
            </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="absolute -inset-10 rounded-full bg-emerald-300/5 blur-3xl" />
            <div className="relative rounded-[28px] border border-white/10 bg-[#0a1728]/90 p-3 shadow-2xl shadow-black/30">
              <div className="rounded-2xl border border-white/7 bg-[#081321] p-6">
                <div className="flex items-center justify-between border-b border-white/7 pb-5">
                  <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-slate-500">Live response queue</p><p className="mt-1 text-xl font-semibold text-white">Incident overview</p></div>
                  <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-xs font-semibold text-emerald-300">Operational</span>
                </div>
                <div className="grid grid-cols-3 gap-3 py-6">
                  {[['Open','08'],['High priority','02'],['Contained','14']].map(([label,value]) => <div className="rounded-xl border border-white/7 bg-white/[.025] p-4" key={label}><p className="text-2xl font-semibold text-white">{value}</p><p className="mt-1 text-xs text-slate-500">{label}</p></div>)}
                </div>
                <div className="space-y-3">
                  {[['CIR-2025-04AF','Suspicious sign-in detected','Investigating','high'],['CIR-2025-7D12','Phishing email reported','Triaged','medium'],['CIR-2025-29BE','Lost encrypted device','Contained','low']].map(([id,title,status,level]) => <div className="flex items-center gap-4 rounded-xl border border-white/7 px-4 py-4" key={id}><span className={`size-2 rounded-full ${level === 'high' ? 'bg-rose-400' : level === 'medium' ? 'bg-amber-300' : 'bg-sky-300'}`} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-white">{title}</p><p className="mt-1 font-mono text-[10px] text-slate-600">{id}</p></div><span className="text-xs text-slate-400">{status}</span></div>)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="process" className="border-y border-white/7 bg-[#091523]">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[.7fr_1.3fr]">
            <div><p className="text-xs font-semibold uppercase tracking-[.2em] text-emerald-300">Designed for assurance</p><h2 className="font-display mt-4 text-3xl font-semibold tracking-tight text-white">From signal to learning</h2><p className="mt-4 max-w-md leading-7 text-slate-500">The workflow turns staff observations into controlled, reviewable records aligned with ISO/IEC 27001:2022 Annex A.</p></div>
            <div className="grid gap-px overflow-hidden rounded-2xl border border-white/8 bg-white/8 sm:grid-cols-2">
              {controls.map(([code,title], index) => <div className="bg-[#091523] p-6" key={code}><span className="font-mono text-xs text-emerald-300">{String(index + 1).padStart(2,'0')} / {code}</span><h3 className="mt-5 font-medium text-white">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{index === 0 ? 'Clear ownership, reporting paths and evidence requirements.' : index === 1 ? 'Consistent severity and category triage for each report.' : index === 2 ? 'Controlled access and an accountable response lifecycle.' : 'Version history supports review and continual improvement.'}</p></div>)}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
