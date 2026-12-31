import { fieldComponent } from '../helpers'
import type { FormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'

interface TanStackFormTextInputProps extends ComponentProps<'input'> {
  field: FormField<string>
}

function FormTextInput(props: TanStackFormTextInputProps) {
  const { field } = props

  return (
    <Input
      type="text"
      id={field.name}
      name={field.name}
      value={field.value}
      onChange={(e) => field.handleChange(e.target.value)}
      onBlur={field.handleBlur}
      aria-invalid={field.meta.isInvalid}
      {...props}
    />
  )
}

export default fieldComponent.create({
  component: FormTextInput,
  replaceProperty: 'field',
})
