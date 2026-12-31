<script setup lang="ts">
import { expectTypeOf } from 'vitest'
import { createFormHook, formOptions, useForm } from '../../../src'
import type { TanStackForm } from '../../../src'

const options = formOptions({ defaultValues: { name: '' } })
const { useAppForm, appFormOptions } = createFormHook({
  fieldComponents: {},
  formComponents: {},
})
const appOptions = appFormOptions({ defaultValues: { age: 0 } })

expectTypeOf(useForm(options)).toExtend<TanStackForm>()
expectTypeOf(useAppForm(appOptions)).toExtend<TanStackForm>()

const props = defineProps<{
  form: TanStackForm<typeof options>
  app: TanStackForm<typeof appOptions>
}>()

expectTypeOf(props.form.getFieldValue('name')).toEqualTypeOf<string>()
expectTypeOf(props.app.getFieldValue('age')).toEqualTypeOf<number>()
// @ts-expect-error Only the app form has an age field.
props.form.getFieldValue('age')
</script>

<template>
  <form.Subscribe :selector="(state) => state.values.name" v-slot="name">
    <p>Hello, {{ name.trim() || 'guest' }}!</p>
  </form.Subscribe>
</template>
