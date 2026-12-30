import React from 'react'
import { expectTypeOf } from 'vitest'
import { createFormHook, getFormHookHelpers } from '../src'
import type { FormField, ReactComponentTree, ReadonlyFormField } from '../src'

function TextFieldComponent(props: {
  field: FormField<string>
  label: string
}) {
  return (
    <input
      aria-label={props.label}
      onChange={(event) => props.field.handleChange(event.target.value)}
    />
  )
}

function NumberFieldComponent(props: { field: ReadonlyFormField<number> }) {
  return String(props.field.value)
}

function FieldInfoComponent(props: { field: ReadonlyFormField }) {
  return String(props.field.value)
}

const { fieldComponent } = getFormHookHelpers()
const TextField = fieldComponent.create({
  component: TextFieldComponent,
  replaceProperty: 'field',
})
const NumberField = fieldComponent.create({
  component: NumberFieldComponent,
  replaceProperty: 'field',
})
const FieldInfo = fieldComponent.create({
  component: FieldInfoComponent,
  replaceProperty: 'field',
})
const MemoTextField = React.memo(TextField)
const LazyTextField = React.lazy(() => Promise.resolve({ default: TextField }))

const reusableFields = {
  inputs: fieldComponent.namespace({
    text: fieldComponent.namespace({
      TextField,
      MemoTextField,
      LazyTextField,
    }),
    numbers: fieldComponent.namespace({ NumberField }),
  }),
  feedback: fieldComponent.namespace({ FieldInfo }),
} satisfies ReactComponentTree

function SubmitButton() {
  return null
}

function FormStatus() {
  return null
}

const {
  useAppForm: useNestedAppForm,
  defineAppFieldGroup: defineNestedAppFieldGroup,
} = createFormHook({
  fieldComponents: reusableFields,
  formComponents: {
    SubmitButton,
    FormStatus,
  },
})

const nestedAppFieldGroup = defineNestedAppFieldGroup(({ strict }) => ({
  name: strict<string>(),
  age: strict<number>(),
}))

function NestedFieldComponentTrees() {
  const form = useNestedAppForm({
    defaultValues: {
      name: '',
      age: 0,
      tags: [''],
      unknown: undefined as unknown,
    },
  })

  return (
    <>
      <form.SubmitButton />
      <form.FormStatus />
      <form.Field name="name">
        {(field) => {
          expectTypeOf<keyof typeof field.inputs.numbers>().toBeNever()
          return (
            <>
              <field.inputs.text.TextField label="Name" />
              <field.inputs.text.MemoTextField label="Name" />
              <field.inputs.text.LazyTextField label="Name" />
              <field.feedback.FieldInfo />
              {/* @ts-expect-error number-only leaves are filtered from string fields */}
              <field.inputs.numbers.NumberField />
            </>
          )
        }}
      </form.Field>
      <form.Field name="age">
        {(field) => {
          expectTypeOf<keyof typeof field.inputs.text>().toBeNever()
          return (
            <>
              <field.inputs.numbers.NumberField />
              {/* @ts-expect-error string-only leaves are filtered from number fields */}
              <field.inputs.text.TextField label="Age" />
            </>
          )
        }}
      </form.Field>
      <form.ArrayField name="tags">
        {(field) => {
          expectTypeOf<keyof typeof field.inputs.text>().toBeNever()
          return <field.feedback.FieldInfo />
        }}
      </form.ArrayField>
      <form.Field name="unknown">
        {(field) => {
          expectTypeOf<keyof typeof field.inputs.text>().toBeNever()
          return <field.feedback.FieldInfo />
        }}
      </form.Field>
      <nestedAppFieldGroup.fields.Field name="name">
        {(field) => (
          <>
            <field.inputs.text.TextField label="Name" />
            {/* @ts-expect-error nested filtering is preserved by app field groups */}
            <field.inputs.numbers.NumberField />
          </>
        )}
      </nestedAppFieldGroup.fields.Field>
    </>
  )
}

void NestedFieldComponentTrees

createFormHook({
  fieldComponents: {
    // @ts-expect-error nested registrations need a namespace
    inputs: { TextField },
  },
  formComponents: {},
})

fieldComponent.namespace({
  // @ts-expect-error each deeper level also needs a namespace
  text: { TextField },
  // @ts-expect-error component-tree leaves must be React components
  value: 'not a component',
})

createFormHook({
  fieldComponents: {},
  formComponents: {
    // @ts-expect-error form components must be React components or wrapping registrations
    invalid: 123,
  },
})
