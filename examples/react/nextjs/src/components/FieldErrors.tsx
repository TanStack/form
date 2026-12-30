import type { ReadonlyFormField } from '@tanstack/react-form'

export function FieldErrors({ field }: { field: ReadonlyFormField }) {
  return field.errors.map((error) => (
    <p key={error.message} role="alert">
      {error.message}
    </p>
  ))
}
