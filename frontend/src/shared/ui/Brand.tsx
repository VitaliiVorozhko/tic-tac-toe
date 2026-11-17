import { theme } from 'antd'
import { useAppTheme } from '@/shared/theme'

export function Brand({ size = 22 }: { size?: number }) {
  const { token } = theme.useToken()
  const { displayFont, displayScale, board } = useAppTheme()

  return (
    <span
      style={{
        fontFamily: displayFont,
        fontSize: Math.round(size * displayScale),
        fontWeight: 700,
        lineHeight: 1,
        whiteSpace: 'nowrap',
        color: token.colorText,
      }}
    >
      Tic <span style={{ color: board.x }}>Tac</span> <span style={{ color: board.o }}>Toe</span>
    </span>
  )
}
