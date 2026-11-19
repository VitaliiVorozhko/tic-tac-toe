import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { LoginForm } from '@/features/login'
import { AuthLayout } from '@/widgets/auth-layout'
import { routes } from '@/shared/config'

export function LoginPage() {
  const { t } = useTranslation()

  return (
    <AuthLayout
      title={t('auth.login.title')}
      footer={
        <>
          {t('auth.login.noAccount')} <Link to={routes.register}>{t('auth.login.toRegister')}</Link>
        </>
      }
    >
      <LoginForm />
    </AuthLayout>
  )
}
