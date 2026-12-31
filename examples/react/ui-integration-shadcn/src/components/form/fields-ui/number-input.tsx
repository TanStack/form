import { fieldComponent } from '../helpers'
import type { FormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'

interface TanStackFormNumberInputProps extends Omit<
  ComponentProps<'input'>,
  'value' | 'onChange'
> {
  field: FormField<number>
}

function FormNumberInput(props: TanStackFormNumberInputProps) {
  const { field, ...inputProps } = props

  return (
    <Input
      {...inputProps}
      type="number"
      id={field.name}
      name={field.name}
      value={field.value}
      onChange={(event) => field.handleChange(event.target.valueAsNumber)}
      onBlur={field.handleBlur}
      aria-invalid={field.meta.isInvalid}
    />
  )
}

export default fieldComponent.create({
  component: FormNumberInput,
  replaceProperty: 'field',
})
