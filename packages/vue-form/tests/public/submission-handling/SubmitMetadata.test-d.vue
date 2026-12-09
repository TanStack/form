<script setup lang="ts">
import { expectTypeOf } from 'vitest'
import { createFormHook, useForm } from '../../../src'
import type { VueForm } from '../../../src'

type Meta = 'save' | 'publish'
const expectedMeta = undefined as Meta | undefined
const expectedSubmitMeta = 'save' as Meta
const { useAppForm, appFormOptions } = createFormHook({
  fieldComponents: {},
  formComponents: {},
})
const options = appFormOptions({
  defaultValues: { details: { name: '' } },
  submitMeta: 'save' as Meta,
  validators: [
    {
      triggers: ['change'],
      run: (context) => {
        if (context.event === 'submit') {
          expectTypeOf(context.submitMeta).toEqualTypeOf<Meta>()
        } else {
          expectTypeOf(context.submitMeta).toBeUndefined()
        }
        return null
      },
    },
  ],
  listeners: [
    {
      triggers: ['submit', 'change'],
      run: (context) => {
        if (context.event === 'submit') {
          expectTypeOf(context.submitMeta).toEqualTypeOf<Meta>()
        } else {
          expectTypeOf(context.submitMeta).toBeUndefined()
        }
      },
    },
  ],
})
const form = useForm({
  ...options,
  onSubmit: ({ submitMeta }) => {
    expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
  },
  onSubmitInvalid: ({ submitMeta }) => {
    expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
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
    :validators="[
      {
        run: ({ submitMeta }) => {
          expectTypeOf(submitMeta).toEqualTypeOf(expectedMeta)
          return null
        },
      },
    ]"
    v-slot="{ group }"
    :on-submit="
      ({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf(expectedSubmitMeta)
      }
    "
    :on-submit-invalid="
      ({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf(expectedSubmitMeta)
      }
    "
  >
    {{
      expectTypeOf(group.handleSubmit).parameter(0).toEqualTypeOf(expectedMeta)
    }}
    <group.Field
      name="name"
      v-slot="{ field }"
      :validators="[
        {
          run: ({ submitMeta }) => {
            expectTypeOf(submitMeta).toEqualTypeOf(expectedMeta)
            return null
          },
        },
      ]"
      :listeners="[
        {
          triggers: ['submit'],
          run: ({ submitMeta }) => {
            expectTypeOf(submitMeta).toEqualTypeOf(expectedMeta)
          },
        },
      ]"
    >
      {{
        expectTypeOf(field.form.handleSubmit)
          .parameter(0)
          .toEqualTypeOf(expectedMeta)
      }}
    </group.Field>
  </form.FormGroup>
</template>
