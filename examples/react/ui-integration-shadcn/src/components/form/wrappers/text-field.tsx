import TanStackFormField from '../fields-ui/field'
import TanStackFormLabel from '../fields-ui/label'
import TanStackFormTextInput from '../fields-ui/text-input'
import TanStackFormError from '../fields-ui/error'
import { fieldComponent } from '../helpers'
import type { ReactFormField } from '@tanstack/react-form'

interface TanStackFormTextFieldProps {
  label?: string
  placeholder?: string
  field: ReactFormField<string>
}

function FormTextField({
  field,
  label,
  placeholder,
}: TanStackFormTextFieldProps) {
  return (
    <TanStackFormField field={field}>
      {label && <TanStackFormLabel field={field}>{label}</TanStackFormLabel>}
      <TanStackFormTextInput
        field={field}
        type="text"
        placeholder={placeholder}
      />
      <TanStackFormError field={field} />
    </TanStackFormField>
  )
}

export default fieldComponent.strict()({
  component: FormTextField,
  replaceProperty: 'field',
})
