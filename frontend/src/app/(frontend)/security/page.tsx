import Link from 'next/link'
import { PublicHeader } from '@/components/PublicHeader'

const risks = [
  ['R-01','Credential compromise','High','Argon2id password hashing, 12-character minimum, five-attempt lockout, opaque 2-hour sessions','Medium'],
  ['R-02','Unauthorised report access','High','Row-level access: owners, reviewers, or explicitly organisation-shared records','Low'],
  ['R-03','Malicious or invalid input','High','Server allowlists, length limits, date checks and schema validation','Low'],
  ['R-04','Record tampering','High','Server-owned identity/status fields, SQL transactions and immutable incident-version evidence','Medium'],
  ['R-05','Sensitive data oversharing','Medium','Private visibility option, data-minimisation guidance and authenticated reads','Low'],
]

export default function SecurityPage() {
  return (
    <main className="min-h-screen bg-[#07111f] text-slate-200">
      <PublicHeader />
      <section className="border-b border-white/8">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10"><p className="text-xs font-semibold uppercase tracking-[.2em] text-emerald-300">Security assurance case</p><h1 className="font-display mt-4 max-w-4xl text-5xl font-semibold tracking-[-.04em] text-white">Decisions you can trace.<br/><span className="text-slate-500">Controls you can test.</span></h1><p className="mt-6 max-w-2xl text-lg leading-8 text-slate-400">A concise evidence pack covering the organisational gap, delivery plan, cybersecurity risks and implemented controls for the Northstar incident portal.</p></div>
      </section>
      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid gap-6 md:grid-cols-3">
          {[['01','Organisational gap','Incident reports previously relied on inconsistent email and verbal escalation, with no common taxonomy, access boundary or auditable lifecycle.'],['02','Project approach','Discover → model threats → implement minimum secure workflow → verify access, validation and production delivery → review residual risk.'],['03','Assurance scope','People, process, technology and suppliers: awareness, response ownership, access management, hosting and continual improvement.']].map(([number,title,body]) => <article className="rounded-2xl border border-white/8 bg-white/[.025] p-6" key={number}><span className="font-mono text-xs text-emerald-300">{number}</span><h2 className="mt-5 text-lg font-semibold text-white">{title}</h2><p className="mt-3 text-sm leading-6 text-slate-500">{body}</p></article>)}
        </div>
        <div className="mt-16 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="text-xs font-semibold uppercase tracking-[.2em] text-emerald-300">Risk register</p><h2 className="font-display mt-3 text-3xl font-semibold text-white">Threat-led control selection</h2></div><p className="max-w-md text-sm leading-6 text-slate-500">Qualitative likelihood × impact scoring. Residual ratings assume controls operate as designed and require periodic review.</p></div>
        <div className="mt-7 overflow-x-auto rounded-2xl border border-white/8">
          <table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-white/[.035] text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">ID / risk</th><th className="px-5 py-4">Inherent</th><th className="px-5 py-4">Treatment &amp; evidence</th><th className="px-5 py-4">Residual</th></tr></thead><tbody className="divide-y divide-white/7">{risks.map(([id,risk,inherent,control,residual]) => <tr key={id}><td className="px-5 py-5"><span className="font-mono text-xs text-emerald-300">{id}</span><span className="ml-3 font-medium text-white">{risk}</span></td><td className="px-5 py-5"><Risk value={inherent} /></td><td className="max-w-xl px-5 py-5 leading-6 text-slate-400">{control}</td><td className="px-5 py-5"><Risk value={residual} /></td></tr>)}</tbody></table>
        </div>
        <div className="mt-16 grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <div><p className="text-xs font-semibold uppercase tracking-[.2em] text-emerald-300">ISO/IEC 27001:2022</p><h2 className="font-display mt-3 text-3xl font-semibold text-white">Control mapping</h2><p className="mt-4 leading-7 text-slate-500">The portal is one part of an ISMS. Policies, training, supplier assurance, exercises and management review remain organisational responsibilities.</p></div>
          <div className="space-y-3">
            {[['A.5.15–18','Access control, identity and authentication','Separate identities; least-privilege SQL queries; hashed opaque tokens in protected cookies.'],['A.5.24–26','Incident planning, assessment and response','Structured category/severity capture and server-owned response status.'],['A.5.27–28','Learning and evidence','Transactional audit versions, timestamps, stable references and reviewable records.'],['A.8.15–16','Logging and monitoring','Durable activity records support monitoring; operational log retention should be defined by policy.'],['Clauses 6, 8, 9, 10','Plan, operate, evaluate, improve','Risk register, scoped controls, verification gates and residual-risk review.']].map(([code,title,body]) => <div className="grid gap-3 rounded-xl border border-white/8 p-5 sm:grid-cols-[120px_1fr]" key={code}><span className="font-mono text-xs text-emerald-300">{code}</span><div><h3 className="font-medium text-white">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-500">{body}</p></div></div>)}
          </div>
        </div>
        <div className="mt-16">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-emerald-300">Implementation evidence</p>
          <h2 className="font-display mt-3 text-3xl font-semibold text-white">Five-language architecture</h2>
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[['HTML','Semantic forms, tables and navigation'],['CSS','Responsive visual system and accessible states'],['JavaScript','Client interaction and secure server integration'],['PHP','Authentication, validation and API authorization'],['SQL','Relational users, sessions, incidents and audit versions']].map(([language,detail]) => <div className="rounded-xl border border-white/8 bg-white/[.025] p-5" key={language}><span className="font-mono text-sm font-bold text-emerald-300">{language}</span><p className="mt-3 text-sm leading-6 text-slate-500">{detail}</p></div>)}
          </div>
          <p className="mt-5 text-sm leading-6 text-slate-500">The Code Layer uses its managed Payload store as a preview fallback. When the server-only PHP API URL is configured, authentication, sessions and incident records are read from the MySQL-backed PHP service.</p>
        </div>
        <div className="mt-16 rounded-2xl border border-emerald-300/15 bg-emerald-300/[.04] p-7 md:flex md:items-center md:justify-between"><div><h2 className="text-lg font-semibold text-white">Assurance checklist</h2><p className="mt-2 text-sm text-slate-500">Test failed login lockout, anonymous route denial, cross-user private-record denial, server-side validation, backup/restore and incident exercises.</p></div><Link className="mt-5 inline-block shrink-0 rounded-full bg-emerald-300 px-5 py-3 text-sm font-bold text-[#07111f] md:mt-0" href="/register">Open the portal</Link></div>
      </section>
    </main>
  )
}

function Risk({ value }: { value: string }) {
  const high = value === 'High'
  return <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${high ? 'border-rose-400/20 bg-rose-400/10 text-rose-300' : value === 'Medium' ? 'border-amber-300/20 bg-amber-300/10 text-amber-200' : 'border-emerald-300/20 bg-emerald-300/10 text-emerald-200'}`}>{value}</span>
}
