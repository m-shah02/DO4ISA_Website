export function PortalMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-10 place-items-center rounded-xl border border-emerald-300/25 bg-emerald-300/10 text-emerald-300 shadow-[0_0_30px_rgba(52,211,153,.08)]">
        <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 24 24">
          <path d="M12 3 4.5 6.2v5.2c0 4.7 3.1 8 7.5 9.6 4.4-1.6 7.5-4.9 7.5-9.6V6.2L12 3Z" stroke="currentColor" strokeWidth="1.6" />
          <path d="m9 12 2 2 4-4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
        </svg>
      </span>
      {!compact && (
        <span>
          <span className="block text-sm font-semibold tracking-wide text-white">CIRNET</span>
          <span className="block text-[10px] font-medium uppercase tracking-[.22em] text-slate-500">Incident portal</span>
          <span className="block text-[10px] font-medium uppercase tracking-[.22em] text-slate-500">by Northstar</span>
        </span>
      )}
    </div>
  )
}
