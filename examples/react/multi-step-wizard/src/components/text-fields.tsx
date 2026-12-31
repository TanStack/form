import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField } from '@tanstack/react-form'

function TextField({
  field,
  label,
}: {
  field: FormField<string>
  label: string
}) {
  return (
    <div>
      <label>
        <div>{label}</div>
        <input
          value={field.value}
          onChange={(e) => field.handleChange(e.target.value)}
          onBlur={field.handleBlur}
        />
      </label>
      {field.errors.map((error) => (
        <div key={error.message} style={{ color: 'red' }}>
          {error.message}
        </div>
      ))}
    </div>
  )
}

const { fieldComponent } = getFormHookHelpers()

const AppTextField = fieldComponent.create({
  component: TextField,
  replaceProperty: 'field',
})

export default AppTextField
