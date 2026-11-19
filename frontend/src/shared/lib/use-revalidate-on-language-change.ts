import { useEffect } from 'react'
import type { FormInstance } from 'antd'
import { useLanguage } from '@/shared/i18n'

/**
 * Ant Design keeps the text of an error from the moment the field was validated, so after a language switch
 * the errors on screen would stay in the old language. This re-checks just the fields that show an error.
 * An effect on the language, not a "languageChanged" listener: the effect runs after the re-render,
 * when the form's rules already carry the new texts.
 */
export function useRevalidateOnLanguageChange(form: FormInstance) {
  const language = useLanguage()

  useEffect(() => {
    const fieldsWithErrors = form
      .getFieldsError()
      .filter(({ errors }) => errors.length > 0)
      .map(({ name }) => name)
    // The returned promise rejects while the fields are still invalid; that is expected here.
    if (fieldsWithErrors.length > 0) void form.validateFields(fieldsWithErrors).catch(() => {})
  }, [form, language])
}
