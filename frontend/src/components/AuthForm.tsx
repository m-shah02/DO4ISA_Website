'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { loginAction, registerAction, type FormState } from '@/app/(frontend)/actions'

const initialState: FormState = {}

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const action = mode === 'login' ? loginAction : registerAction
  const [state, formAction, pending] = useActionState(action, initialState)
  const registering = mode === 'register'

  return (
    <form action={formAction} className="space-y-5">
      {registering && (
        <>
          <Field autoComplete="name" label="Full name" name="name" placeholder="Alex Morgan" />
          <Field autoComplete="email" label="Work email" name="email" placeholder="alex@northstar.org" type="email" />
        </>
      )}
      <Field autoComplete="username" label="Username" name="username" placeholder="alex.morgan" />
      <Field autoComplete={registering ? 'new-password' : 'current-password'} label="Password" name="password" placeholder="••••••••••••" type="password" />
      {registering && <p className="-mt-2 text-xs leading-5 text-slate-500">Use at least 12 characters. Passwords are hashed by the authentication service and never shown to portal users.</p>}
      {state.error && (
        <p aria-live="polite" className="rounded-xl border border-rose-400/20 bg-rose-400/8 px-4 py-3 text-sm text-rose-200">{state.error}</p>
      )}
      <button disabled={pending} className="w-full rounded-xl bg-emerald-300 px-5 py-3.5 text-sm font-bold text-[#07111f] shadow-[0_12px_40px_rgba(52,211,153,.16)] transition hover:bg-emerald-200 disabled:cursor-wait disabled:opacity-60" type="submit">
        {pending ? 'Securing session…' : registering ? 'Create secure account' : 'Sign in securely'}
      </button>
      <p className="text-center text-sm text-slate-500">
        {registering ? 'Already registered?' : 'Need a portal account?'}{' '}
        <Link className="font-semibold text-emerald-300 hover:text-emerald-200" href={registering ? '/login' : '/register'}>
          {registering ? 'Sign in' : 'Create one'}
        </Link>
      </p>
    </form>
  )
}

function Field({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-300">{label}</span>
      <input required className="w-full rounded-xl border border-white/10 bg-white/[.035] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-300/60 focus:ring-4 focus:ring-emerald-300/8" {...props} />
    </label>
  )
}
