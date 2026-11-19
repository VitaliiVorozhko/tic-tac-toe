import { Button, Result } from 'antd'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { routes } from '@/shared/config'

export function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <Result
      status="404"
      title={t('notFoundPage.title')}
      extra={
        <Link to={routes.game}>
          <Button type="primary">{t('notFoundPage.toGame')}</Button>
        </Link>
      }
    />
  )
}
