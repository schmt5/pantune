import { createContext, useContext } from 'react'
import { DEFAULT_LANGUAGE, I18N } from './i18n'

/** The app provides the language from the settings. */
export const I18nContext = createContext(I18N[DEFAULT_LANGUAGE])

/** Texts and date formats in the language the app is shown in. */
export function useI18n() {
  return useContext(I18nContext)
}
