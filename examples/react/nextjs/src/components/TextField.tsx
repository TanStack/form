import type { ComponentProps } from 'react'
import { FieldErrors } from './FieldErrors'
import type { FormField } from '@tanstack/react-form'

interface TextFieldProps extends ComponentProps<'input'> {
  field: FormField<string>
  label: string
}

export function TextField(props: TextFieldProps) {
  const { label, field, ...inputProps } = props

  return (
    <div>
      <label>
        {label}
        <input
          name={field.name}
          required
          value={field.value}
          onChange={(event) => field.handleChange(event.target.value)}
          onBlur={field.handleBlur}
          {...inputProps}
        />
      </label>
      <FieldErrors field={field} />
    </div>
  )
}
