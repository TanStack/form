import { fieldComponent } from '../helpers'
import type { ReactFormField } from '@tanstack/react-form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface SelectOption<TValue extends string> {
  label: string
  value: TValue
}

interface TanStackFormSelectProps<TValue extends string> {
  field: ReactFormField<TValue>
  options: ReadonlyArray<NoInfer<SelectOption<TValue>>>
  placeholder?: string
}

function FormSelect<TValue extends string>({
  field,
  options,
  placeholder,
}: TanStackFormSelectProps<TValue>) {
  function handleChange(value: string) {
    const option = options.find((item) => item.value === value)
    if (option) {
      field.handleChange(option.value)
    }
  }

  return (
    <Select value={field.value} onValueChange={handleChange}>
      <SelectTrigger
        id={field.name}
        onBlur={field.handleBlur}
        aria-invalid={field.meta.isInvalid}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

const AbstractSelectField = fieldComponent.generic({
  component: FormSelect,
  replaceProperty: 'field',
})

// It's important to export this if you emit declaration files. This example
// doesn't, but keep it in mind.
export class SelectFieldDefinition extends AbstractSelectField {
  render: typeof this.component<this['value']> = this.component
}

export default SelectFieldDefinition.createComponent()
