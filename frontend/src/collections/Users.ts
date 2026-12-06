import type { Access, CollectionConfig, FieldAccess } from 'payload'

const isAppUser = (user: { collection?: string } | null | undefined) =>
  user?.collection === 'users'

const selfOnly: Access = ({ req }) => {
  if (!isAppUser(req.user)) return false
  return { id: { equals: req.user!.id } }
}

const serverManagedRole: FieldAccess = () => false

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    loginWithUsername: {
      allowEmailLogin: false,
      requireEmail: true,
      requireUsername: true,
    },
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    tokenExpiration: 2 * 60 * 60,
  },
  access: {
    admin: () => false,
    create: () => true,
    delete: () => false,
    read: selfOnly,
    update: selfOnly,
  },
  admin: {
    hidden: true,
    useAsTitle: 'username',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      maxLength: 80,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'reporter',
      saveToJWT: true,
      options: [
        { label: 'Reporter', value: 'reporter' },
        { label: 'Security reviewer', value: 'reviewer' },
      ],
      access: {
        create: serverManagedRole,
        update: serverManagedRole,
      },
    },
  ],
  timestamps: true,
  versions: false,
}
