import { FieldErrors } from './FieldErrors'
import type { FormField } from '@tanstack/react-form'

export function TextField({
  field,
  label,
  autoComplete,
}: {
  field: FormField<string>
  label: string
  autoComplete?: string
}) {
  return (
    <div>
      <label>
        {label}
        <input
          name={field.name}
          autoComplete={autoComplete}
          required
          value={field.value}
          onChange={(event) => field.handleChange(event.target.value)}
          onBlur={field.handleBlur}
        />
      </label>
      <FieldErrors field={field} />
    </div>
  )
}
