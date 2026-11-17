import type { CSSProperties, ReactNode } from 'react'
import { theme, Typography } from 'antd'
import { useAppTheme } from '@/shared/theme'

interface PageTitleProps {
  children: ReactNode
  level?: 1 | 2 | 3 | 4
  style?: CSSProperties
}

export function PageTitle({ children, level = 2, style }: PageTitleProps) {
  const { token } = theme.useToken()
  const { displayFont, displayScale } = useAppTheme()
  const headingSizes = [token.fontSizeHeading1, token.fontSizeHeading2, token.fontSizeHeading3, token.fontSizeHeading4]
  // Ant Design types heading sizes as number | string (a CSS value in CSS-variable mode).
  const baseSize = Number.parseFloat(String(headingSizes[level - 1])) || token.fontSizeLG * 1.5

  return (
    <Typography.Title
      level={level}
      style={{ fontFamily: displayFont, fontSize: Math.round(baseSize * displayScale), lineHeight: 1.15, ...style }}
    >
      {children}
    </Typography.Title>
  )
}
