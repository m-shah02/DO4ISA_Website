'use client'

import { useActionState } from 'react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { reportIncidentAction, type FormState } from '@/app/(frontend)/actions'

const initialState: FormState = {}

export function ReportForm() {
  const [state, action, pending] = useActionState(reportIncidentAction, initialState)
  const router = useRouter()

  useEffect(() => {
    if (state.success) router.refresh()
  }, [router, state.success])

  return (
    <form action={action} className="space-y-8">
      <section className="rounded-2xl border border-white/8 bg-white/[.025] p-6 md:p-8">
        <div className="mb-7 flex items-start gap-4">
          <Step number="01" />
          <div><h2 className="font-display text-xl font-semibold text-white">What happened?</h2><p className="mt-1 text-sm text-slate-500">Record observable facts. Avoid speculation and unnecessary personal data.</p></div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Incident title" name="title" placeholder="Suspicious invoice email received" className="md:col-span-2" />
          <Select label="Category" name="category" options={[['phishing','Phishing / social engineering'],['malware','Malware / ransomware'],['access','Unauthorised access'],['data','Data loss or disclosure'],['availability','Service disruption'],['other','Other']]} />
          <Select label="Severity" name="severity" options={[['low','Low — minimal impact'],['medium','Medium — limited impact'],['high','High — significant impact'],['critical','Critical — active major incident']]} />
          <Field label="When did it occur?" name="occurredAt" type="datetime-local" className="md:col-span-2" />
          <TextArea label="Description" name="description" placeholder="Describe what you observed, affected systems, and the sequence of events…" className="md:col-span-2" />
        </div>
      </section>
      <section className="rounded-2xl border border-white/8 bg-white/[.025] p-6 md:p-8">
        <div className="mb-7 flex items-start gap-4">
          <Step number="02" />
          <div><h2 className="font-display text-xl font-semibold text-white">Containment &amp; sharing</h2><p className="mt-1 text-sm text-slate-500">Help responders understand what has already been done.</p></div>
        </div>
        <div className="space-y-5">
          <TextArea label="Actions already taken (optional)" name="actionsTaken" placeholder="Disconnected device, preserved email headers, contacted line manager…" />
          <Select label="Who can view this report?" name="visibility" options={[['organisation','Organisation feed — all signed-in users'],['private','Private — me and security reviewers only']]} />
        </div>
      </section>
      {state.error && <p aria-live="polite" className="rounded-xl border border-rose-400/20 bg-rose-400/8 px-4 py-3 text-sm text-rose-200">{state.error}</p>}
      {state.success && <p aria-live="polite" className="rounded-xl border border-emerald-300/20 bg-emerald-300/8 px-4 py-3 text-sm text-emerald-200">{state.success}</p>}
      <div className="flex items-center justify-between gap-5">
        <p className="max-w-lg text-xs leading-5 text-slate-500">Submitting creates a time-stamped, versioned record. Ownership, reference and workflow status are assigned on the server.</p>
        <button disabled={pending} className="shrink-0 rounded-xl bg-emerald-300 px-6 py-3.5 text-sm font-bold text-[#07111f] hover:bg-emerald-200 disabled:opacity-60" type="submit">
          {pending ? 'Submitting…' : 'Submit incident'}
        </button>
      </div>
    </form>
  )
}

function Step({ number }: { number: string }) {
  return <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-emerald-300/20 bg-emerald-300/8 font-mono text-xs font-bold text-emerald-300">{number}</span>
}

function Field({ label, className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className={className}><span className="mb-2 block text-sm font-medium text-slate-300">{label}</span><input required className="w-full rounded-xl border border-white/10 bg-[#07111f]/60 px-4 py-3.5 text-sm text-white outline-none focus:border-emerald-300/60 focus:ring-4 focus:ring-emerald-300/8" {...props} /></label>
}

function TextArea({ label, className = '', ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return <label className={className}><span className="mb-2 block text-sm font-medium text-slate-300">{label}</span><textarea required={props.name === 'description'} rows={5} className="w-full resize-y rounded-xl border border-white/10 bg-[#07111f]/60 px-4 py-3.5 text-sm leading-6 text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/60 focus:ring-4 focus:ring-emerald-300/8" {...props} /></label>
}

function Select({ label, name, options }: { label: string; name: string; options: [string,string][] }) {
  return <label><span className="mb-2 block text-sm font-medium text-slate-300">{label}</span><select required defaultValue="" name={name} className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3.5 text-sm text-white outline-none focus:border-emerald-300/60"><option disabled value="">Select an option</option>{options.map(([value,text]) => <option key={value} value={value}>{text}</option>)}</select></label>
}
