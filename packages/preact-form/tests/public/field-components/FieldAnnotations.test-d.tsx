import { createFormHook, getFormHookHelpers } from '../../../src'
import type { FormField, ReadonlyFormField } from '../../../src'

function Display({ field }: { field: ReadonlyFormField<string> }) {
  return <span>{field.value}</span>
}

function Edit({ field }: { field: FormField<string> }) {
  return (
    <input
      value={field.value}
      onInput={(e) => field.handleChange(e.currentTarget.value)}
    />
  )
}

function Confirm({ field }: { field: FormField<string, 'yes'> }) {
  return <button onClick={() => field.handleChange('yes')}>Confirm</button>
}

const { fieldComponent } = getFormHookHelpers()
const { useAppForm } = createFormHook({
  fieldComponents: {
    Display: fieldComponent.loose(Display, 'field'),
    Confirm: fieldComponent.loose(Confirm, 'field'),
    Edit: fieldComponent.loose(Edit, 'field'),
  },
  formComponents: {},
})

export function FieldAnnotations() {
  const form = useAppForm({
    defaultValues: {
      name: '',
      answer: 'yes' as 'yes' | 'no',
      data: null as unknown,
    },
  })

  return (
    <>
      <form.Field name="name">{(field) => <field.Edit />}</form.Field>
      <form.Field name="answer">
        {(field) => (
          <>
            <field.Display />
            <field.Confirm />
            {/* @ts-expect-error Edit can write strings other than 'yes' and 'no' */}
            <field.Edit />
          </>
        )}
      </form.Field>
      <form.Field name="data">
        {(field) => (
          // @ts-expect-error The value of an unknown field might not be a string
          <field.Display />
        )}
      </form.Field>
    </>
  )
}
