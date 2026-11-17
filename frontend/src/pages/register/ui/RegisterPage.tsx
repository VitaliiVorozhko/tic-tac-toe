import { Link } from 'react-router'
import { RegisterForm } from '@/features/register'
import { AuthLayout } from '@/widgets/auth-layout'
import { routes } from '@/shared/config'

export function RegisterPage() {
  return (
    <AuthLayout
      title="Create an account"
      footer={
        <>
          Already have an account? <Link to={routes.login}>Log in</Link>
        </>
      }
    >
      <RegisterForm />
    </AuthLayout>
  )
}
