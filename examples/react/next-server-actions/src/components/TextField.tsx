import { FieldErrors } from './FieldErrors'
import type { ReactFormField } from '@tanstack/react-form'

export function TextField({
  field,
  label,
  autoComplete,
}: {
  field: ReactFormField<string>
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
