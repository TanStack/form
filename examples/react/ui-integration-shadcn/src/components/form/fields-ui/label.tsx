import { fieldComponent } from '../helpers'
import type { ReadonlyFormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'
import { Label } from '@/components/ui/label'

interface TanStackFormLabelProps extends ComponentProps<typeof Label> {
  field: ReadonlyFormField
}

function FormLabel(props: TanStackFormLabelProps) {
  const { field } = props
  return <Label {...props} htmlFor={props.htmlFor ?? field.name} />
}

export default fieldComponent.create({
  component: FormLabel,
  replaceProperty: 'field',
})
