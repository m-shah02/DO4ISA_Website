import 'server-only'

import config from '@payload-config'
import { cookies } from 'next/headers'
import { getPayload } from '@/lib/payload'
import type { User } from '@/payload-types'
import { hasPhpBackend, phpApi, type PortalUser } from '@/lib/php-api'

const SESSION_COOKIE = 'app-session'
const SESSION_SECONDS = 2 * 60 * 60

export function createAppAuth(appUserCollection: 'users') {
  return {
    async currentUser(): Promise<PortalUser | null> {
      const token = (await cookies()).get(SESSION_COOKIE)?.value
      if (!token) return null

      if (hasPhpBackend()) {
        try {
          return await phpApi<PortalUser>('/me', { token })
        } catch {
          return null
        }
      }

      const payload = await getPayload({ config })
      const authHeaders = new Headers({ Authorization: `JWT ${token}` })
      const { user } = await payload.auth({ headers: authHeaders })

      if (!user || user.collection !== appUserCollection) return null
      return user as User as PortalUser
    },

    async login(username: string, password: string) {
      if (hasPhpBackend()) {
        const result = await phpApi<{ token: string; user: PortalUser }>('/login', {
          body: { password, username },
          method: 'POST',
        })
        await setSessionCookie(result.token)
        return result.user
      }

      const payload = await getPayload({ config })
      const result = await payload.login({
        collection: appUserCollection,
        data: { username, password },
        overrideAccess: false,
      })

      if (!result.token || !result.user || result.user.collection !== appUserCollection) {
        throw new Error('Invalid credentials')
      }

      await setSessionCookie(result.token)

      return result.user as User as PortalUser
    },

    async register(input: {
      email: string
      name: string
      password: string
      username: string
    }) {
      if (hasPhpBackend()) {
        const result = await phpApi<{ token: string; user: PortalUser }>('/register', {
          body: input,
          method: 'POST',
        })
        await setSessionCookie(result.token)
        return result.user
      }

      const payload = await getPayload({ config })
      await payload.create({
        collection: appUserCollection,
        data: { ...input, role: 'reporter' },
        overrideAccess: false,
      })
      return this.login(input.username, input.password)
    },

    async logout() {
      const cookieStore = await cookies()
      const token = cookieStore.get(SESSION_COOKIE)?.value
      if (hasPhpBackend() && token) {
        await phpApi('/logout', { method: 'POST', token }).catch(() => undefined)
      }
      cookieStore.delete(SESSION_COOKIE)
    },

    async sessionToken() {
      return (await cookies()).get(SESSION_COOKIE)?.value
    },
  }
}

async function setSessionCookie(token: string) {
  ;(await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    maxAge: SESSION_SECONDS,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })
}

export const appAuth = createAppAuth('users')
