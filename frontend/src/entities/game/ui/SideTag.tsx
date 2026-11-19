import { Tag } from 'antd'
import { Trans } from 'react-i18next'
import { useAppTheme } from '@/shared/theme'
import type { PlayerSymbol } from '../model/types'

/** "You: O" — which side the user played, in the board's colour for that symbol. */
export function SideTag({ symbol }: { symbol: PlayerSymbol }) {
  const { board } = useAppTheme()
  return (
    <Tag style={{ marginInlineEnd: 0 }}>
      <Trans
        i18nKey="game.sides.yourSide"
        values={{ symbol }}
        components={{
          s: (
            <span
              style={{ fontFamily: board.symbolFont, fontWeight: 700, color: symbol === 'X' ? board.x : board.o }}
            />
          ),
        }}
      />
    </Tag>
  )
}
