import React from 'react'
import { expectTypeOf } from 'vitest'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { TanStackForm, ReadonlyFormField } from '../../../src'

// @ts-expect-error the options object is required, even with no components
createFormHook()

const emptyOptions = createFormHook({})
const defaultsOnly = createFormHook({
  defaultOptions: { forms: { errorVisibility: () => true } },
})

expectTypeOf<
  keyof TanStackForm<typeof emptyOptions.appFormOptions>
>().toEqualTypeOf<keyof TanStackForm>()
expectTypeOf<
  keyof TanStackForm<typeof defaultsOnly.appFormOptions>
>().toEqualTypeOf<keyof TanStackForm>()

function TextInput({
  field,
  label,
}: {
  field: ReadonlyFormField<string>
  label: string
}) {
  return <input aria-label={label} value={field.value} readOnly />
}

function Submit({ form, label }: { form: TanStackForm; label: string }) {
  return <button onClick={() => void form.handleSubmit()}>{label}</button>
}

const { fieldComponent, formComponent } = getFormHookHelpers()
const { useAppForm: useFieldOnlyForm } = createFormHook({
  fieldComponents: {
    TextInput: fieldComponent.create({
      component: TextInput,
      replaceProperty: 'field',
    }),
  },
})
const { useAppForm: useFormOnlyForm } = createFormHook({
  formComponents: {
    Submit: formComponent.create({
      component: Submit,
      replaceProperty: 'form',
    }),
  },
})

function OptionalComponents() {
  const fieldOnly = useFieldOnlyForm({ defaultValues: { name: '', age: 0 } })
  const formOnly = useFormOnlyForm({ defaultValues: { name: '' } })

  // @ts-expect-error omitted form components do not expose arbitrary components
  fieldOnly.MissingComponent
  // @ts-expect-error registered form component props remain required
  const missingLabel = <formOnly.Submit />

  return (
    <>
      <formOnly.Submit label="Submit" />
      <formOnly.Field name="name">
        {(field) => {
          expectTypeOf(field.value).toEqualTypeOf<string>()
          // @ts-expect-error omitted field components do not expose arbitrary components
          field.MissingComponent
          return null
        }}
      </formOnly.Field>
      <fieldOnly.Field name="name">
        {(field) => <field.TextInput label="Name" />}
      </fieldOnly.Field>
      <fieldOnly.Field name="age">
        {/* @ts-expect-error string components remain filtered from number fields */}
        {(field) => <field.TextInput label="Age" />}
      </fieldOnly.Field>
    </>
  )
}
