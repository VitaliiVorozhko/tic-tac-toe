import { theme } from 'antd'
import { Trans } from 'react-i18next'
import { useAppTheme } from '@/shared/theme'

/** The app name in the display font; parts of it take the colours of X and O ("Tic Tac Toe" / "Хрестики-нулики"). */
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
      <Trans
        i18nKey="brand.name"
        components={{ x: <span style={{ color: board.x }} />, o: <span style={{ color: board.o }} /> }}
      />
    </span>
  )
}
