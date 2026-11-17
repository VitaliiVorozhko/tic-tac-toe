import { LogoutOutlined } from '@ant-design/icons'
import { useMutation } from '@tanstack/react-query'
import { Button } from 'antd'
import { endSession, sessionApi } from '@/entities/session'

/** compact: icon only, for narrow headers. */
export function LogoutButton({ compact = false }: { compact?: boolean }) {
  const logout = useMutation({
    mutationFn: sessionApi.logout,
    // Log out locally even if the server call fails.
    onSettled: () => endSession(),
  })

  return (
    <Button
      type={compact ? 'text' : 'default'}
      shape={compact ? 'circle' : 'default'}
      icon={<LogoutOutlined />}
      loading={logout.isPending}
      onClick={() => logout.mutate()}
      aria-label="Log out"
      title={compact ? 'Log out' : undefined}
    >
      {compact ? null : 'Log out'}
    </Button>
  )
}
