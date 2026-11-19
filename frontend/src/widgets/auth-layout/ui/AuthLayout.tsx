import type { ReactNode } from 'react'
import { Card, Col, Flex, Grid, Row, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { Board, type Cell } from '@/entities/game'
import { LanguageSwitcher } from '@/features/switch-language'
import { ThemeSwitcher } from '@/features/switch-theme'
import { SoundToggle } from '@/features/toggle-sound'
import { Brand, PageTitle } from '@/shared/ui'
import styles from './AuthLayout.module.css'

const SAMPLE_BOARD: Cell[] = ['X', 'O', null, 'O', 'X', null, null, null, 'X']
const SAMPLE_LINE = [0, 4, 8]

interface AuthLayoutProps {
  title: string
  children: ReactNode
  footer: ReactNode
}

/** Shell for the login and registration pages: a glimpse of the game next to the form. */
export function AuthLayout({ title, children, footer }: AuthLayoutProps) {
  const { t } = useTranslation()
  const isMobile = Grid.useBreakpoint().md === false

  return (
    <Flex
      vertical
      className={styles.screen}
      style={{
        padding: isMobile ? 16 : 24,
        paddingBottom: `calc(${isMobile ? 16 : 24}px + env(safe-area-inset-bottom))`,
        boxSizing: 'border-box',
      }}
    >
      <Flex justify="flex-end" gap={4}>
        <SoundToggle />
        <LanguageSwitcher />
        <ThemeSwitcher />
      </Flex>

      <Flex flex={1} align="center" justify="center">
        {/* No horizontal gutter on phones: its negative side margins would overflow the screen. */}
        <Row gutter={[isMobile ? 0 : 64, 32]} align="middle" style={{ width: '100%', maxWidth: 960 }}>
          {!isMobile && (
            <Col md={12}>
              <Flex vertical gap={24} align="flex-start">
                <Brand size={40} />
                <Typography.Paragraph type="secondary" style={{ fontSize: 17, margin: 0, maxWidth: 380 }}>
                  {t('auth.tagline')}
                </Typography.Paragraph>
                <Board board={SAMPLE_BOARD} winningLine={SAMPLE_LINE} size="small" />
              </Flex>
            </Col>
          )}
          <Col xs={24} md={12}>
            {isMobile && (
              <Flex justify="center" style={{ marginBottom: 24 }}>
                <Brand size={32} />
              </Flex>
            )}
            <Card style={{ maxWidth: 420, margin: '0 auto' }}>
              <PageTitle level={3} style={{ marginTop: 0 }}>
                {title}
              </PageTitle>
              {children}
              <Typography.Paragraph style={{ marginTop: 16, marginBottom: 0, textAlign: 'center' }}>
                {footer}
              </Typography.Paragraph>
            </Card>
          </Col>
        </Row>
      </Flex>
    </Flex>
  )
}
