import type { FormInstance } from 'antd'
import { isApiError } from '@/shared/api'

/**
 * Marks the form fields the server rejected (400 with field errors).
 * The server's own messages are English, so each field shows the form's own translated text for that field
 * (`messages`, keyed by form field name); fields without a text here are left alone.
 * Backend field names are PascalCase, form fields camelCase. Returns true if any error was attached.
 */
export function applyServerFieldErrors(
  form: FormInstance,
  error: unknown,
  messages: Record<string, string>,
): boolean {
  if (!isApiError(error)) return false

  const fields = Object.keys(error.fieldErrors)
    .map((serverName) => serverName.charAt(0).toLowerCase() + serverName.slice(1))
    .filter((name) => messages[name] !== undefined && form.getFieldInstance(name) !== undefined)
    .map((name) => ({ name, errors: [messages[name]] }))

  form.setFields(fields)
  return fields.length > 0
}
