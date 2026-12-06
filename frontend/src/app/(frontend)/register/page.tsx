import { AuthForm } from '@/components/AuthForm'
import { AuthShell } from '../login/page'

export default function RegisterPage() {
  return <AuthShell eyebrow="Join the reporting network" title="Create your account" intro="Use your organisational identity. Accounts have reporter access by default."><AuthForm mode="register" /></AuthShell>
}
