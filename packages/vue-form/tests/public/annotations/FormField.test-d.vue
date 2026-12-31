<script setup lang="ts">
import { createFormHook, getFormHookHelpers } from '../../../src'
import TextEditor from './TextEditor.test-d.vue'
import TextReader from './TextReader.test-d.vue'

const { fieldComponent } = getFormHookHelpers()
const { useAppForm } = createFormHook({
  fieldComponents: {
    Editor: fieldComponent.loose(TextEditor, 'field'),
    Reader: fieldComponent.loose(TextReader, 'field'),
  },
  formComponents: {},
})
const form = useAppForm({
  defaultValues: {
    name: '',
    role: 'admin' as const,
    other: undefined as unknown,
  },
})
</script>

<template>
  <form.Field name="name" v-slot="{ field }">
    <field.Editor />
    <field.Reader />
  </form.Field>

  <form.Field name="role" v-slot="{ field }">
    <field.Reader />
    <!-- @vue-expect-error A string editor could write a different role. -->
    <field.Editor />
  </form.Field>

  <form.Field name="other" v-slot="{ field }">
    <!-- @vue-expect-error An unknown value might not be a string. -->
    <field.Reader />
  </form.Field>
</template>
