import { useMemo } from 'react'
import { fieldComponent } from '../helpers'
import type { FormField } from '@tanstack/react-form'
import type { ComponentProps } from 'react'
import { Slider } from '@/components/ui/slider'

interface IntegerSliderProps extends ComponentProps<typeof Slider> {
  field: FormField<number>
}

function IntegerSlider(props: IntegerSliderProps) {
  const { field } = props

  const value = useMemo(() => [field.value], [field.value])

  return (
    <Slider
      value={value}
      onValueChange={([newValue]) => field.handleChange(newValue)}
      {...props}
    />
  )
}

export default fieldComponent.create({
  component: IntegerSlider,
  replaceProperty: 'field',
})
