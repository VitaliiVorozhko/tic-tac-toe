import type { FormInstance } from 'antd'
import { isApiError } from '@/shared/api'

/** Backend field names are PascalCase, form fields camelCase. Returns true if any error was attached. */
export function applyServerFieldErrors(form: FormInstance, error: unknown): boolean {
  if (!isApiError(error)) return false

  const fields = Object.entries(error.fieldErrors)
    .map(([name, errors]) => ({ name: name.charAt(0).toLowerCase() + name.slice(1), errors }))
    .filter(({ name }) => form.getFieldInstance(name) !== undefined)

  form.setFields(fields)
  return fields.length > 0
}
