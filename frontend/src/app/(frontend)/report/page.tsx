import { redirect } from 'next/navigation'
import { PortalHeader } from '@/components/PortalHeader'
import { ReportForm } from '@/components/ReportForm'
import { appAuth } from '@/lib/app-auth'

export default async function ReportPage() {
  const user = await appAuth.currentUser()
  if (!user) redirect('/login')

  return (
    <main className="min-h-screen bg-[#07111f] text-slate-200">
      <PortalHeader name={user.name || user.username || 'Portal user'} />
      <div className="mx-auto max-w-4xl px-6 py-12 lg:px-10">
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-emerald-300">Protected submission</p>
        <h1 className="font-display mt-3 text-4xl font-semibold tracking-tight text-white">Report an incident</h1>
        <p className="mt-3 mb-9 max-w-2xl leading-7 text-slate-500">Share enough factual detail for the response team to assess impact and act. Do not upload malware, passwords, or secret keys.</p>
        <ReportForm />
      </div>
    </main>
  )
}
