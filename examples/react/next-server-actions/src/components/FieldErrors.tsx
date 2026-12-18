import type { ReactFormField } from '@tanstack/react-form'

export function FieldErrors({ field }: { field: ReactFormField }) {
  return field.errors.map((error) => (
    <p key={error.message} role="alert">
      {error.message}
    </p>
  ))
}
