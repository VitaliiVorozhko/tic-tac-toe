import { Flex, Spin } from 'antd'

/** A centred spinner over the whole visible screen (dvh: without the mobile address bar). */
export function FullPageSpinner() {
  return (
    <Flex justify="center" align="center" style={{ minHeight: '100dvh' }}>
      <Spin size="large" />
    </Flex>
  )
}
