import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { RegisterForm } from '@/features/register'
import { AuthLayout } from '@/widgets/auth-layout'
import { routes } from '@/shared/config'

export function RegisterPage() {
  const { t } = useTranslation()

  return (
    <AuthLayout
      title={t('auth.register.title')}
      footer={
        <>
          {t('auth.register.haveAccount')} <Link to={routes.login}>{t('auth.register.toLogin')}</Link>
        </>
      }
    >
      <RegisterForm />
    </AuthLayout>
  )
}
