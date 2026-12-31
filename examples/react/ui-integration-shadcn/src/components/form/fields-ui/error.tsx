import { fieldComponent } from '../helpers'
import type { ReadonlyFormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'
import { FieldError } from '@/components/ui/field'

interface TanStackFormErrorProps extends ComponentProps<typeof FieldError> {
  field: ReadonlyFormField
}

function FormError(props: TanStackFormErrorProps) {
  const { field } = props
  return <FieldError {...props} errors={field.errors} />
}

export default fieldComponent.create({
  component: FormError,
  replaceProperty: 'field',
})
