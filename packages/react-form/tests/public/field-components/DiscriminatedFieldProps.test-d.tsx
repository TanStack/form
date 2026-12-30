import React from 'react'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { FormField } from '../../../src'

type InputProps =
  | { field: FormField<string>; variant: 'label'; label: string }
  | { field: FormField<string>; variant: 'icon'; icon: string }
  | { field: FormField<number>; variant: 'number'; step: number }

function Input(props: InputProps) {
  if (props.variant === 'number') return props.step
  return props.variant === 'label' ? props.label : props.icon
}

const { fieldComponent } = getFormHookHelpers()
const { useAppForm } = createFormHook({
  fieldComponents: {
    Input: fieldComponent.create({
      component: Input,
      replaceProperty: 'field',
    }),
  },
})

export function DiscriminatedFieldProps({
  defaultValues,
}: {
  defaultValues: { name: string; count: number; mixed: string | number }
}) {
  const form = useAppForm({ defaultValues })
  return (
    <>
      <form.Field name="name">
        {(field) => (
          <>
            <field.Input variant="label" label="Name" />
            <field.Input variant="icon" icon="person" />
            {/* @ts-expect-error the label variant requires its label */}
            <field.Input variant="label" />
            {/* @ts-expect-error the icon variant requires its icon */}
            <field.Input variant="icon" />
            {/* @ts-expect-error the label variant does not accept icon props */}
            <field.Input variant="label" icon="person" />
            {/* @ts-expect-error the injected field prop is removed */}
            <field.Input variant="label" label="Name" field={field} />
            {/* @ts-expect-error a string field excludes the number branch */}
            <field.Input variant="number" step={1} />
          </>
        )}
      </form.Field>
      <form.Field name="count">
        {(field) => (
          <>
            <field.Input variant="number" step={1} />
            {/* @ts-expect-error a number field excludes the string branches */}
            <field.Input variant="label" label="Count" />
          </>
        )}
      </form.Field>
      <form.Field name="mixed">
        {(field) => {
          // @ts-expect-error no branch accepts the entire union
          void field.Input
          return null
        }}
      </form.Field>
    </>
  )
}
