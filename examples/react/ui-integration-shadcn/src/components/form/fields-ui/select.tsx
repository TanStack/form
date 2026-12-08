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
  return (
    <Select value={field.value} onValueChange={field.handleChange as never}>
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

export default fieldComponent.loose()({
  component: FormSelect,
  // We'd like to keep the generic, so don't replace properties
  // replaceProperty: 'field'
})
