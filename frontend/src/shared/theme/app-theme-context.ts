import { createContext, useContext } from 'react'
import { notebookTheme, type AppTheme } from './themes'

export const AppThemeContext = createContext<AppTheme>(notebookTheme)

/** App-specific theme values that Ant Design tokens do not cover: display font, board look. */
export function useAppTheme(): AppTheme {
  return useContext(AppThemeContext)
}
