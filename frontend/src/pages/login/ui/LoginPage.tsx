import { Link } from 'react-router'
import { LoginForm } from '@/features/login'
import { AuthLayout } from '@/widgets/auth-layout'
import { routes } from '@/shared/config'

export function LoginPage() {
  return (
    <AuthLayout
      title="Welcome back"
      footer={
        <>
          No account yet? <Link to={routes.register}>Create one</Link>
        </>
      }
    >
      <LoginForm />
    </AuthLayout>
  )
}
