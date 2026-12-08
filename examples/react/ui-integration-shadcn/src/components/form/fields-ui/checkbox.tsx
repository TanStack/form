import { fieldComponent } from '../helpers'
import type { ReactFormField } from '@tanstack/react-form'
import { Checkbox } from '@/components/ui/checkbox'

interface TanStackFormCheckboxProps {
  field: ReactFormField<boolean>
}

function FormCheckbox({ field }: TanStackFormCheckboxProps) {
  return (
    <Checkbox
      id={field.name}
      checked={field.value}
      onCheckedChange={(checked) => field.handleChange(checked === true)}
      onBlur={field.handleBlur}
      aria-invalid={field.meta.isInvalid}
    />
  )
}

export default fieldComponent.strict()({
  component: FormCheckbox,
  replaceProperty: 'field',
})
