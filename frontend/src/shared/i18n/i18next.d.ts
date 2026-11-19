import 'i18next'
import type { Translation } from './locales/en'

// Makes t() type-checked: t('game.newGame') compiles, t('game.nwe') does not.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation'
    resources: { translation: Translation }
  }
}
