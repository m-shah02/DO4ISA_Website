import { randomUUID } from 'crypto'
import type { Access, CollectionBeforeChangeHook, CollectionConfig, FieldAccess, Where } from 'payload'

type PortalUser = {
  collection?: string
  id: number | string
  role?: 'reporter' | 'reviewer'
}

const getPortalUser = (user: unknown) => user as PortalUser | null

const isPortalUser = (user: unknown) => getPortalUser(user)?.collection === 'users'
const isReviewer = (user: unknown) =>
  isPortalUser(user) && getPortalUser(user)?.role === 'reviewer'

const canCreate: Access = ({ req }) => isPortalUser(req.user)

const canRead: Access = ({ req }) => {
  const user = getPortalUser(req.user)
  if (!isPortalUser(user)) return false
  if (isReviewer(user)) return true

  const visibilityFilter: Where = {
    or: [
      { reporter: { equals: user!.id } },
      { visibility: { equals: 'organisation' } },
    ],
  }
  return visibilityFilter
}

const reviewerOnly: Access = ({ req }) => isReviewer(req.user)
const serverOnly: FieldAccess = () => false

const setServerFields: CollectionBeforeChangeHook = ({ data, operation, req }) => {
  if (operation !== 'create') return data

  const user = getPortalUser(req.user)
  if (!isPortalUser(user)) throw new Error('Authentication required')

  return {
    ...data,
    reference: `CIR-${new Date().getUTCFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`,
    reporter: user!.id,
    status: 'new',
  }
}

export const Incidents: CollectionConfig = {
  slug: 'incidents',
  access: {
    create: canCreate,
    delete: reviewerOnly,
    read: canRead,
    update: reviewerOnly,
  },
  admin: {
    group: 'Security operations',
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'title', 'severity', 'status', 'createdAt'],
  },
  defaultSort: '-createdAt',
  hooks: {
    beforeChange: [setServerFields],
  },
  fields: [
    {
      name: 'reference',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      access: {
        create: serverOnly,
        update: serverOnly,
      },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      minLength: 5,
      maxLength: 120,
      index: true,
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'Phishing / social engineering', value: 'phishing' },
        { label: 'Malware / ransomware', value: 'malware' },
        { label: 'Unauthorised access', value: 'access' },
        { label: 'Data loss or disclosure', value: 'data' },
        { label: 'Service disruption', value: 'availability' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      name: 'severity',
      type: 'select',
      required: true,
      options: [
        { label: 'Low', value: 'low' },
        { label: 'Medium', value: 'medium' },
        { label: 'High', value: 'high' },
        { label: 'Critical', value: 'critical' },
      ],
    },
    {
      name: 'occurredAt',
      type: 'date',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
      minLength: 20,
      maxLength: 4000,
    },
    {
      name: 'actionsTaken',
      type: 'textarea',
      maxLength: 2000,
    },
    {
      name: 'visibility',
      type: 'select',
      required: true,
      defaultValue: 'organisation',
      options: [
        { label: 'Organisation feed', value: 'organisation' },
        { label: 'Private to me and reviewers', value: 'private' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Triaged', value: 'triaged' },
        { label: 'Investigating', value: 'investigating' },
        { label: 'Contained', value: 'contained' },
        { label: 'Closed', value: 'closed' },
      ],
      admin: {
        position: 'sidebar',
      },
      access: {
        create: serverOnly,
        update: ({ req }) => isReviewer(req.user),
      },
    },
    {
      name: 'reporter',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      maxDepth: 0,
      access: {
        create: serverOnly,
        update: serverOnly,
      },
    },
  ],
  timestamps: true,
  versions: {
    maxPerDoc: 30,
  },
}
