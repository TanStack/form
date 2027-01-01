<script setup lang="ts">
import type { ReadonlyFormField } from '@tanstack/vue-form'

defineProps<{ field: ReadonlyFormField }>()
</script>

<template>
  <template v-if="field.meta.isTouched && field.meta.isInvalid">
    <em role="alert">
      {{ field.errors.map((error) => error.message).join(', ') }}
    </em>
  </template>
  <span v-if="field.meta.isValidating" aria-live="polite"> Validating... </span>
</template>
