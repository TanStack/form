<script setup lang="ts">
import { expectTypeOf } from 'vitest'
import { createFormHook, useForm } from '../../../src'
import type { VueForm } from '../../../src'

type Meta = 'save' | 'publish'
const expectedMeta = undefined as Meta | undefined
const { useAppForm, appFormOptions } = createFormHook({
  fieldComponents: {},
  formComponents: {},
})
const options = appFormOptions({
  defaultValues: { details: { name: '' } },
  submitMeta: 'save' as Meta,
})
const form = useForm({
  ...options,
  onSubmit: ({ submitMeta }) => {
    expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
  },
  onSubmitInvalid: ({ submitMeta }) => {
    expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
  },
})
const app = useAppForm(options)
expectTypeOf(app.handleSubmit).parameter(0).toEqualTypeOf<Meta | undefined>()
expectTypeOf<VueForm<typeof options>['handleSubmit']>()
  .parameter(0)
  .toEqualTypeOf<Meta | undefined>()
// @ts-expect-error Submit calls cannot widen the metadata type.
form.handleSubmit('delete')
</script>

<template>
  <form.FormGroup
    name="details"
    v-slot="{ group }"
    :on-submit="
      ({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf(expectedMeta)
      }
    "
    :on-submit-invalid="
      ({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf(expectedMeta)
      }
    "
  >
    {{
      expectTypeOf(group.handleSubmit).parameter(0).toEqualTypeOf(expectedMeta)
    }}
    <group.Field name="name" v-slot="{ field }">
      {{
        expectTypeOf(field.form.handleSubmit)
          .parameter(0)
          .toEqualTypeOf(expectedMeta)
      }}
    </group.Field>
  </form.FormGroup>
</template>
