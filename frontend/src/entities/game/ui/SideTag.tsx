import { Tag } from 'antd'
import { useAppTheme } from '@/shared/theme'
import type { PlayerSymbol } from '../model/types'

/** "You: O" — which side the user played, in the board's colour for that symbol. */
export function SideTag({ symbol }: { symbol: PlayerSymbol }) {
  const { board } = useAppTheme()
  return (
    <Tag style={{ marginInlineEnd: 0 }}>
      You:{' '}
      <span style={{ fontFamily: board.symbolFont, fontWeight: 700, color: symbol === 'X' ? board.x : board.o }}>
        {symbol}
      </span>
    </Tag>
  )
}
