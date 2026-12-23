import { FieldErrors } from './FieldErrors'
import type { ReactFormField } from '@tanstack/react-form'

export function NumberField({
  field,
  label,
}: {
  field: ReactFormField<number>
  label: string
}) {
  return (
    <div>
      <label>
        {label}
        <input
          name={field.name}
          type="number"
          required
          value={Number.isNaN(field.value) ? '' : field.value}
          onChange={(event) => field.handleChange(event.target.valueAsNumber)}
          onBlur={field.handleBlur}
        />
      </label>
      <FieldErrors field={field} />
    </div>
  )
}
