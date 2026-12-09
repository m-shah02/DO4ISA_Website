'use server'

import { redirect } from 'next/navigation'
import { appAuth } from '@/lib/app-auth'
import { createIncident } from '@/lib/portal-data'

export type FormState = {
  error?: string
  success?: string
  fieldErrors?: Partial<Record<
      'title' | 'category' | 'severity' | 'occurredAt' |
      'description' | 'actionsTaken' | 'visibility',
      string
  >>
}

const categories = ['phishing', 'malware', 'access', 'data', 'availability', 'other'] as const
const severities = ['low', 'medium', 'high', 'critical'] as const
const visibilities = ['organisation', 'private'] as const

const text = (formData: FormData, name: string) => {
  const value = formData.get(name)
  return typeof value === 'string' ? value.trim() : ''
}

const isOneOf = <T extends readonly string[]>(value: string, values: T): value is T[number] =>
  values.includes(value as T[number])

export async function loginAction(_state: FormState, formData: FormData): Promise<FormState> {
  const username = text(formData, 'username')
  const password = text(formData, 'password')

  if (!username || !password) return { error: 'Enter your username and password.' }

  try {
    await appAuth.login(username, password)
  } catch {
    return { error: 'The username or password is incorrect.' }
  }

  redirect('/dashboard')
}

export async function registerAction(_state: FormState, formData: FormData): Promise<FormState> {
  const name = text(formData, 'name')
  const username = text(formData, 'username').toLowerCase()
  const email = text(formData, 'email').toLowerCase()
  const password = text(formData, 'password')

  if (name.length < 2 || name.length > 80) return { error: 'Enter your full name.' }
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    return { error: 'Username must be 3–32 characters using letters, numbers, dots, dashes or underscores.' }
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Enter a valid email address.' }
  if (password.length < 12) return { error: 'Use a password of at least 12 characters.' }

  try {
    await appAuth.register({ email, name, password, username })
  } catch {
    return { error: 'We could not create that account. The username or email may already be in use.' }
  }

  redirect('/dashboard')
}

export async function logoutAction() {
  await appAuth.logout()
  redirect('/')
}


export async function reportIncidentAction(
    _state: FormState,
    formData: FormData,
): Promise<FormState> {
  const user = await appAuth.currentUser()
  if (!user) return { error: 'Your session has expired. Sign in again.' }

  const title = text(formData, 'title')
  const category = text(formData, 'category')
  const severity = text(formData, 'severity')
  const occurredAt = text(formData, 'occurredAt')
  const description = text(formData, 'description')
  const actionsTaken = text(formData, 'actionsTaken')
  const visibility = text(formData, 'visibility')

  const fieldErrors: NonNullable<FormState['fieldErrors']> = {}

  if (title.length < 5) {
    fieldErrors.title = 'Title must contain at least 5 characters.'
  } else if (title.length > 120) {
    fieldErrors.title = 'Title cannot exceed 120 characters.'
  }

  if (!isOneOf(category, categories)) {
    fieldErrors.category = 'Please select a valid incident category.'
  }

  if (!isOneOf(severity, severities)) {
    fieldErrors.severity = 'Please select a valid severity.'
  }

  if (!isOneOf(visibility, visibilities)) {
    fieldErrors.visibility = 'Please select who can view this report.'
  }

  if (!description) {
    fieldErrors.description = 'Please provide an incident description.'
  } else if (description.length < 20) {
    fieldErrors.description = 'Description must contain at least 20 characters.'
  } else if (description.length > 4000) {
    fieldErrors.description = 'Description cannot exceed 4,000 characters.'
  }

  if (actionsTaken.length > 2000) {
    fieldErrors.actionsTaken = 'Actions taken cannot exceed 2,000 characters.'
  }

  const occurred = new Date(occurredAt)

  if (!occurredAt || Number.isNaN(occurred.getTime())) {
    fieldErrors.occurredAt = 'Please enter a valid incident date and time.'
  } else if (occurred.getTime() > Date.now() + 60_000) {
    fieldErrors.occurredAt = 'Incident date and time cannot be in the future.'
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors }
  }

  try {
    const incident = await createIncident(user, {
      actionsTaken: actionsTaken || null,
      category: category as typeof categories[number],
      description,
      occurredAt: occurred.toISOString(),
      severity: severity as typeof severities[number],
      title,
      visibility: visibility as typeof visibilities[number],
    }, await appAuth.sessionToken())

    return {
      success: `Report ${incident.reference} was submitted securely.`,
    }
  } catch (error) {
    console.error('CIRNET incident submission failed:', error)

    return {
      error: 'The report could not be saved. Please try again.',
    }
  }
}
