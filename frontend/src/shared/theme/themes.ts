import { theme as antdTheme, type ThemeConfig } from 'antd'

export type ThemeId = 'notebook' | 'evening'

export interface BoardStyle {
  variant: 'notebook' | 'cushion'
  symbolFont: string
  x: string
  o: string
  line: string
  frameBg: string
  frameBorder: string
  cellBg: string
  cellHover: string
  winBg: string
  winBorder: string
  lastMove: string
}

export interface AppTheme {
  id: ThemeId
  label: string
  isDark: boolean
  displayFont: string
  /** Handwritten fonts look smaller at the same size. */
  displayScale: number
  pageBackground: string
  antd: ThemeConfig
  board: BoardStyle
}

const BODY_FONT = "'Nunito', system-ui, -apple-system, 'Segoe UI', sans-serif"
const CAVEAT = "'Caveat', 'Segoe Print', cursive"
const COMFORTAA = "'Comfortaa', 'Nunito', sans-serif"

const notebookPaper = '#FBF5EA'
const notebookGrid = '#D9E3EE'

export const notebookTheme: AppTheme = {
  id: 'notebook',
  label: 'Notebook',
  isDark: false,
  displayFont: CAVEAT,
  displayScale: 1.3,
  pageBackground: `linear-gradient(${notebookGrid} 1px, transparent 1px) 0 0 / 24px 24px,
    linear-gradient(90deg, ${notebookGrid} 1px, transparent 1px) 0 0 / 24px 24px, ${notebookPaper}`,
  antd: {
    algorithm: antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: '#2F5FA8',
      colorInfo: '#2F5FA8',
      colorSuccess: '#3E8E5E',
      colorError: '#C8473D',
      colorWarning: '#C9932B',
      colorText: '#2E3440',
      colorTextSecondary: '#5B6474',
      colorBgLayout: notebookPaper,
      colorBgContainer: '#FFFDF7',
      colorBgElevated: '#FFFDF7',
      colorBorder: '#CBD5E1',
      colorBorderSecondary: '#E3E9EF',
      fontFamily: BODY_FONT,
      fontSize: 15,
      borderRadius: 10,
      borderRadiusLG: 14,
    },
    components: {
      Layout: { bodyBg: 'transparent', headerBg: '#FFFDF7', headerHeight: 60, headerPadding: '0 24px' },
      Menu: { itemBg: 'transparent' },
      Button: { fontWeight: 600, primaryShadow: 'none', defaultShadow: 'none' },
      Card: { headerFontSize: 17 },
      Table: { headerBg: '#F6F1E6', rowHoverBg: '#F2F5F9' },
    },
  },
  board: {
    variant: 'notebook',
    symbolFont: CAVEAT,
    x: '#2F5FA8',
    o: '#C8473D',
    line: '#2E3440',
    frameBg: '#FFFDF7',
    frameBorder: '#CBD5E1',
    cellBg: 'transparent',
    cellHover: 'rgba(47, 95, 168, 0.08)',
    winBg: 'rgba(233, 185, 73, 0.45)',
    winBorder: 'transparent',
    lastMove: 'rgba(47, 95, 168, 0.45)',
  },
}

const eveningBase = '#211E2E'

export const eveningTheme: AppTheme = {
  id: 'evening',
  label: 'Evening',
  isDark: true,
  displayFont: COMFORTAA,
  displayScale: 0.9,
  // A warm pool of lamp light at the top of the page.
  pageBackground: `radial-gradient(ellipse 80% 50% at 50% -10%, rgba(244, 196, 106, 0.14), transparent 70%), ${eveningBase}`,
  antd: {
    algorithm: antdTheme.darkAlgorithm,
    token: {
      colorPrimary: '#F4C46A',
      colorInfo: '#9DB6F2',
      colorSuccess: '#9FD3B0',
      colorError: '#F2867F',
      colorWarning: '#F4C46A',
      colorText: '#EEE8F6',
      colorTextSecondary: '#A9A0C0',
      colorBgBase: eveningBase,
      colorBgLayout: eveningBase,
      colorBgContainer: '#2C2840',
      colorBgElevated: '#38334F',
      colorBorder: '#4A4366',
      colorBorderSecondary: '#3A3552',
      fontFamily: BODY_FONT,
      fontSize: 15,
      borderRadius: 14,
      borderRadiusLG: 20,
    },
    components: {
      Layout: { bodyBg: 'transparent', headerBg: '#2C2840', headerHeight: 60, headerPadding: '0 24px' },
      Menu: { itemBg: 'transparent' },
      // Honey is light, so text on primary buttons is dark.
      Button: { fontWeight: 600, primaryColor: eveningBase, primaryShadow: 'none', defaultShadow: 'none' },
      Card: { headerFontSize: 17 },
      Table: { headerBg: '#332E4A', rowHoverBg: '#332E4A' },
    },
  },
  board: {
    variant: 'cushion',
    symbolFont: COMFORTAA,
    x: '#F4C46A',
    o: '#9DB6F2',
    line: 'transparent',
    frameBg: '#2C2840',
    frameBorder: '#3A3552',
    cellBg: '#38334F',
    cellHover: '#443E60',
    winBg: 'rgba(159, 211, 176, 0.2)',
    winBorder: '#9FD3B0',
    lastMove: '#F4C46A',
  },
}

export const appThemes: Record<ThemeId, AppTheme> = {
  notebook: notebookTheme,
  evening: eveningTheme,
}
