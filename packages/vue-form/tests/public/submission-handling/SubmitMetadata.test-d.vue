<script setup lang="ts">
import { expectTypeOf } from 'vitest'
import { createFormHook, useForm } from '../../../src'
import type { TanStackForm } from '../../../src'

type Meta = 'save' | 'publish'
const expectedMeta = undefined as Meta | undefined
const expectedSubmitMeta = 'save' as Meta
const { useAppForm, appFormOptions } = createFormHook({
  fieldComponents: {},
  formComponents: {},
})
const options = appFormOptions({
  defaultValues: { details: { name: '' } },
  onSubmitMeta: 'save' as Meta,
  validators: [
    {
      triggers: ['change'],
      run: (context) => {
        if (context.event === 'submit') {
          expectTypeOf(context.meta).toEqualTypeOf<Meta>()
        } else {
          expectTypeOf(context.meta).toBeUndefined()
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
          expectTypeOf(context.meta).toEqualTypeOf<Meta>()
        } else {
          expectTypeOf(context.meta).toBeUndefined()
        }
      },
    },
  ],
})
const form = useForm({
  ...options,
  onSubmit: ({ meta }) => {
    expectTypeOf(meta).toEqualTypeOf<Meta>()
  },
  onSubmitInvalid: ({ meta }) => {
    expectTypeOf(meta).toEqualTypeOf<Meta>()
  },
})
const app = useAppForm(options)
expectTypeOf(app.handleSubmit).parameter(0).toEqualTypeOf<Meta | undefined>()
expectTypeOf<TanStackForm<typeof options>['handleSubmit']>()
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
        run: ({ meta }) => {
          expectTypeOf(meta).toEqualTypeOf(expectedMeta)
          return null
        },
      },
    ]"
    v-slot="{ group }"
    :on-submit="
      ({ meta }) => {
        expectTypeOf(meta).toEqualTypeOf(expectedSubmitMeta)
      }
    "
    :on-submit-invalid="
      ({ meta }) => {
        expectTypeOf(meta).toEqualTypeOf(expectedSubmitMeta)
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
          run: ({ meta }) => {
            expectTypeOf(meta).toEqualTypeOf(expectedMeta)
            return null
          },
        },
      ]"
      :listeners="[
        {
          triggers: ['submit'],
          run: ({ meta }) => {
            expectTypeOf(meta).toEqualTypeOf(expectedMeta)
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
