
'use client'

import { useActionState, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { reportIncidentAction, type FormState } from '@/app/(frontend)/actions'

type FormValues = {
  title: string
  category: string
  severity: string
  occurredAt: string
  description: string
  actionsTaken: string
  visibility: string
}

const emptyValues: FormValues = {
  title: '',
  category: '',
  severity: '',
  occurredAt: '',
  description: '',
  actionsTaken: '',
  visibility: '',
}

export function ReportForm() {
  const [state, action, pending] = useActionState(reportIncidentAction, {})
  const [values, setValues] = useState<FormValues>(emptyValues)
  const [edited, setEdited] = useState<Set<string>>(new Set())
  const router = useRouter()

  useEffect(() => {
    if (state.success) {
      setValues(emptyValues)
      setEdited(new Set())
      router.refresh()
    }
  }, [state.success, router])

  function updateValue(name: keyof FormValues, value: string) {
    setValues(previous => ({ ...previous, [name]: value }))
    setEdited(previous => new Set(previous).add(name))
  }

  function errorFor(name: keyof FormValues) {
    return edited.has(name) ? undefined : state.fieldErrors?.[name]
  }

  return (
      <form
          action={action}
          noValidate
          onSubmit={() => setEdited(new Set())}
          className="space-y-8"
      >
        <section className="rounded-2xl border border-white/8 bg-white/[.025] p-6 md:p-8">
          <div className="mb-7 flex items-start gap-4">
            <Step number="01" />
            <div>
              <h2 className="font-display text-xl font-semibold text-white">
                What happened?
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Record observable facts. Avoid speculation and unnecessary personal data.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Field
                label="Incident title"
                name="title"
                placeholder="Suspicious invoice email received"
                value={values.title}
                onChange={e => updateValue('title', e.target.value)}
                error={errorFor('title')}
                maxLength={120}
                className="md:col-span-2"
            />

            <Select
                label="Category"
                name="category"
                value={values.category}
                onChange={e => updateValue('category', e.target.value)}
                error={errorFor('category')}
                options={[
                  ['phishing', 'Phishing / social engineering'],
                  ['malware', 'Malware / ransomware'],
                  ['access', 'Unauthorised access'],
                  ['data', 'Data loss or disclosure'],
                  ['availability', 'Service disruption'],
                  ['other', 'Other'],
                ]}
            />

            <Select
                label="Severity"
                name="severity"
                value={values.severity}
                onChange={e => updateValue('severity', e.target.value)}
                error={errorFor('severity')}
                options={[
                  ['low', 'Low — minimal impact'],
                  ['medium', 'Medium — limited impact'],
                  ['high', 'High — significant impact'],
                  ['critical', 'Critical — active major incident'],
                ]}
            />

            <Field
                label="When did it occur?"
                name="occurredAt"
                type="datetime-local"
                value={values.occurredAt}
                onChange={e => updateValue('occurredAt', e.target.value)}
                error={errorFor('occurredAt')}
                className="md:col-span-2"
            />

            <TextArea
                label="Description"
                name="description"
                placeholder="Describe what you observed, affected systems, and the sequence of events…"
                value={values.description}
                onChange={e => updateValue('description', e.target.value)}
                error={errorFor('description')}
                maxLength={4000}
                className="md:col-span-2"
            />
            <p className="text-right text-xs text-slate-500 md:col-span-2">
              {values.description.length}/4000 characters
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-white/8 bg-white/[.025] p-6 md:p-8">
          <div className="mb-7 flex items-start gap-4">
            <Step number="02" />
            <div>
              <h2 className="font-display text-xl font-semibold text-white">
                Containment &amp; sharing
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Help responders understand what has already been done.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <TextArea
                label="Actions already taken (optional)"
                name="actionsTaken"
                placeholder="Disconnected device, preserved email headers, contacted line manager…"
                value={values.actionsTaken}
                onChange={e => updateValue('actionsTaken', e.target.value)}
                error={errorFor('actionsTaken')}
                maxLength={2000}
            />

            <Select
                label="Who can view this report?"
                name="visibility"
                value={values.visibility}
                onChange={e => updateValue('visibility', e.target.value)}
                error={errorFor('visibility')}
                options={[
                  ['organisation', 'Organisation feed — all signed-in users'],
                  ['private', 'Private — me and security reviewers only'],
                ]}
            />
          </div>
        </section>

        {state.error && (
            <p aria-live="polite" className="rounded-xl border border-rose-400/20 bg-rose-400/8 px-4 py-3 text-sm text-rose-200">
              {state.error}
            </p>
        )}

        {state.success && (
            <p aria-live="polite" className="rounded-xl border border-emerald-300/20 bg-emerald-300/8 px-4 py-3 text-sm text-emerald-200">
              {state.success}
            </p>
        )}

        <div className="flex items-center justify-between gap-5">
          <p className="max-w-lg text-xs leading-5 text-slate-500">
            Submitting creates a time-stamped, versioned record. Ownership,
            reference and workflow status are assigned on the server.
          </p>

          <button
              disabled={pending}
              className="shrink-0 rounded-xl bg-emerald-300 px-6 py-3.5 text-sm font-bold text-[#07111f] hover:bg-emerald-200 disabled:opacity-60"
              type="submit"
          >
            {pending ? 'Submitting…' : 'Submit incident'}
          </button>
        </div>
      </form>
  )
}

function Step({ number }: { number: string }) {
  return (
      <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-emerald-300/20 bg-emerald-300/8 font-mono text-xs font-bold text-emerald-300">
      {number}
    </span>
  )
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
}

function Field({ label, error, className = '', ...props }: FieldProps) {
  return (
      <label className={className}>
      <span className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </span>
        <input
            {...props}
            required
            aria-invalid={!!error}
            aria-describedby={error ? `${props.name}-error` : undefined}
            className={`w-full rounded-xl border bg-[#07111f]/60 px-4 py-3.5 text-sm text-white outline-none focus:ring-4 ${
                error
                    ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-400/10'
                    : 'border-white/10 focus:border-emerald-300/60 focus:ring-emerald-300/8'
            }`}
        />
        {error && <ErrorMessage name={props.name} error={error} />}
      </label>
  )
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  error?: string
}

function TextArea({ label, error, className = '', ...props }: TextAreaProps) {
  return (
      <label className={className}>
      <span className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </span>
        <textarea
            {...props}
            required={props.name === 'description'}
            rows={5}
            aria-invalid={!!error}
            aria-describedby={error ? `${props.name}-error` : undefined}
            className={`w-full resize-y rounded-xl border bg-[#07111f]/60 px-4 py-3.5 text-sm leading-6 text-white outline-none placeholder:text-slate-600 focus:ring-4 ${
                error
                    ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-400/10'
                    : 'border-white/10 focus:border-emerald-300/60 focus:ring-emerald-300/8'
            }`}
        />
        {error && <ErrorMessage name={props.name} error={error} />}
      </label>
  )
}

function Select({
                  label,
                  name,
                  value,
                  onChange,
                  error,
                  options,
                }: {
  label: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  error?: string
  options: [string, string][]
}) {
  return (
      <label>
      <span className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </span>
        <select
            required
            name={name}
            value={value}
            onChange={onChange}
            aria-invalid={!!error}
            aria-describedby={error ? `${name}-error` : undefined}
            className={`w-full rounded-xl border bg-[#07111f] px-4 py-3.5 text-sm text-white outline-none focus:ring-4 ${
                error
                    ? 'border-rose-400 focus:ring-rose-400/10'
                    : 'border-white/10 focus:border-emerald-300/60'
            }`}
        >
          <option disabled value="">Select an option</option>
          {options.map(([optionValue, text]) => (
              <option key={optionValue} value={optionValue}>
                {text}
              </option>
          ))}
        </select>
        {error && <ErrorMessage name={name} error={error} />}
      </label>
  )
}

function ErrorMessage({ name, error }: { name?: string; error: string }) {
  return (
      <span
          id={`${name}-error`}
          className="mt-2 block text-xs font-medium text-rose-300"
      >
      {error}
    </span>
  )
}
