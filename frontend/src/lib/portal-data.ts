import 'server-only'

import config from '@payload-config'
import { getPayload } from '@/lib/payload'
import type { User } from '@/payload-types'
import {
  hasPhpBackend,
  phpApi,
  type PortalIncident,
  type PortalUser,
} from '@/lib/php-api'

export type IncidentInput = Pick<
  PortalIncident,
  'actionsTaken' | 'category' | 'description' | 'occurredAt' | 'severity' | 'title' | 'visibility'
>

export async function listIncidents(
  user: PortalUser,
  token?: string,
): Promise<{ docs: PortalIncident[]; totalDocs: number }> {
  if (hasPhpBackend()) {
    if (!token) throw new Error('Authentication required')
    return phpApi<{ docs: PortalIncident[]; totalDocs: number }>('/incidents', { token })
  }

  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'incidents',
    limit: 50,
    overrideAccess: false,
    sort: '-createdAt',
    user: user as User,
  })

  return {
    docs: result.docs as PortalIncident[],
    totalDocs: result.totalDocs,
  }
}

export async function createIncident(
  user: PortalUser,
  input: IncidentInput,
  token?: string,
): Promise<PortalIncident> {
  if (hasPhpBackend()) {
    if (!token) throw new Error('Authentication required')
    return phpApi<PortalIncident>('/incidents', {
      body: input,
      method: 'POST',
      token,
    })
  }

  const payload = await getPayload({ config })
  const incident = await payload.create({
    collection: 'incidents',
    data: {
      ...input,
      actionsTaken: input.actionsTaken || undefined,
      reference: 'server-assigned',
      reporter: String(user.id),
      status: 'new',
    },
    overrideAccess: false,
    user: user as User,
  })
  return incident as PortalIncident
}
