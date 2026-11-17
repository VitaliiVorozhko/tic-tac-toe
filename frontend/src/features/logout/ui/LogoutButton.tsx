import { LogoutOutlined } from '@ant-design/icons'
import { useMutation } from '@tanstack/react-query'
import { Button } from 'antd'
import { endSession, sessionApi } from '@/entities/session'

export function LogoutButton() {
  const logout = useMutation({
    mutationFn: sessionApi.logout,
    // Log out locally even if the server call fails.
    onSettled: () => endSession(),
  })

  return (
    <Button icon={<LogoutOutlined />} loading={logout.isPending} onClick={() => logout.mutate()}>
      Log out
    </Button>
  )
}
