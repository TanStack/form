<script setup lang="ts">
import type { ReadonlyFormField } from '@tanstack/vue-form'

defineProps<{ field: ReadonlyFormField }>()
</script>

<template>
  <small :role="field.meta.isInvalid ? 'alert' : undefined" aria-live="polite">
    {{ field.errors.map((error) => error.message).join('\n') }}
  </small>
</template>
