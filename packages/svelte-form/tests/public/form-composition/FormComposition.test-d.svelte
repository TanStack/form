<script lang="ts">
  import { expectTypeOf } from 'vitest'
  import { createFormHook, getFormHookHelpers } from '../../../src'
  import TextFieldComponent from '../../adapter/TextField.svelte'
  import SummaryComponent from '../../adapter/Summary.svelte'
  import type { Component } from 'svelte'

  const { fieldComponent, formComponent } = getFormHookHelpers()

  const TextField = fieldComponent.strict()({
    component: TextFieldComponent,
    replaceProperty: 'field',
  })
  // Brand only: the component keeps its props and is exposed on any field.
  const Hint = fieldComponent.loose<unknown>()({
    component: {} as Component<{ text: string }>,
  })
  const Summary = formComponent.create({
    component: SummaryComponent,
    replaceProperty: 'form',
  })

  // @ts-expect-error `label` is not a field prop.
  fieldComponent.strict()({ component: TextFieldComponent, replaceProperty: 'label' })
  // @ts-expect-error `field` is not a form prop.
  formComponent.create({ component: TextFieldComponent, replaceProperty: 'field' })

  const { useAppForm } = createFormHook({
    fieldComponents: { inputs: { TextField }, Hint },
    formComponents: { Summary },
  })

  const form = useAppForm(() => ({
    defaultValues: { name: '', age: 0 },
  }))

  // @ts-expect-error `AppForm` is gone: registered form components provide the form.
  form.AppForm
  // @ts-expect-error A text field does not fit a number.
  new form.inputs.TextField({ target: document.body, props: { name: 'age', label: 'Age' } })
</script>

<form.Summary />

<form.inputs.TextField name="name" label="Name" />
<form.Hint name="age" text="Shown on every field" />
