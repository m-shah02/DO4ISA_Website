import Link from 'next/link'
import { redirect } from 'next/navigation'
import { PortalHeader } from '@/components/PortalHeader'
import { appAuth } from '@/lib/app-auth'
import { listIncidents } from '@/lib/portal-data'

const severityStyles: Record<string, string> = {
  critical: 'bg-rose-400/10 text-rose-300 border-rose-400/20',
  high: 'bg-orange-400/10 text-orange-300 border-orange-400/20',
  medium: 'bg-amber-300/10 text-amber-200 border-amber-300/20',
  low: 'bg-sky-300/10 text-sky-200 border-sky-300/20',
}

export default async function DashboardPage() {
  const user = await appAuth.currentUser()
  if (!user) redirect('/login')

  const incidents = await listIncidents(user, await appAuth.sessionToken())
  const open = incidents.docs.filter((item) => item.status !== 'closed').length
  const critical = incidents.docs.filter((item) => item.severity === 'critical' || item.severity === 'high').length

  return (
    <main className="min-h-screen bg-[#07111f] text-slate-200">
      <PortalHeader name={user.name || user.username || 'Portal user'} actions={<Link className="hidden rounded-full bg-emerald-300 px-4 py-2 text-sm font-bold text-[#07111f] hover:bg-emerald-200 sm:block" href="/report">New report</Link>} />
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div><p className="text-xs font-semibold uppercase tracking-[.2em] text-emerald-300">Operational workspace</p><h1 className="font-display mt-3 text-4xl font-semibold tracking-tight text-white">Incident feed</h1><p className="mt-3 text-slate-500">Reports shared with the organisation, plus your private submissions.</p></div>
          <p className="font-mono text-xs text-slate-600">Access filtered for {user.role || 'reporter'}</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[['Visible reports', incidents.totalDocs],['Open cases',open],['High / critical',critical]].map(([label,value]) => <div className="rounded-2xl border border-white/8 bg-white/[.025] p-5" key={label}><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-semibold text-white">{value}</p></div>)}
        </div>
        <section className="mt-8 overflow-hidden rounded-2xl border border-white/8 bg-white/[.02]">
          <div className="flex items-center justify-between border-b border-white/8 px-6 py-5"><h2 className="font-medium text-white">Latest activity</h2><span className="text-xs text-slate-600">Newest first</span></div>
          {incidents.docs.length === 0 ? (
            <div className="px-6 py-16 text-center"><div className="mx-auto grid size-12 place-items-center rounded-2xl border border-emerald-300/15 bg-emerald-300/5 text-emerald-300">✓</div><h3 className="mt-5 font-medium text-white">No incidents visible yet</h3><p className="mt-2 text-sm text-slate-500">Be the first to create a controlled incident record.</p><Link className="mt-6 inline-block text-sm font-semibold text-emerald-300" href="/report">Submit a report →</Link></div>
          ) : (
            <div className="divide-y divide-white/7">
              {incidents.docs.map((incident) => (
                <article className="grid gap-4 px-6 py-5 transition hover:bg-white/[.02] md:grid-cols-[1fr_auto] md:items-center" key={incident.id}>
                  <div className="min-w-0"><div className="flex flex-wrap items-center gap-3"><h3 className="font-medium text-white">{incident.title}</h3><span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${severityStyles[incident.severity] || severityStyles.low}`}>{incident.severity}</span></div><div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600"><span className="font-mono">{incident.reference}</span><span>{incident.category}</span><span>{new Date(incident.createdAt).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})}</span></div></div>
                  <div className="flex items-center gap-3"><span className="rounded-lg bg-white/5 px-3 py-2 text-xs capitalize text-slate-300">{incident.status}</span><span className="text-xs text-slate-600">{incident.visibility === 'private' ? 'Private' : 'Shared'}</span></div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
