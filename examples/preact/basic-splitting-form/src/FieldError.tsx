import type { ReadonlyFormField } from '@tanstack/preact-form'

interface FieldInfoProps {
  field: ReadonlyFormField
}

export function FieldError({ field }: FieldInfoProps) {
  return (
    <small role={field.meta.isInvalid ? 'alert' : undefined} aria-live="polite">
      {field.errors.map((e) => e.message).join('\n')}
    </small>
  )
}
