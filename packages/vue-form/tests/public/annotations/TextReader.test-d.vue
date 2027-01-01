<script setup lang="ts">
import type { ReadonlyFormField } from '../../../src'

defineProps<{ field: ReadonlyFormField<string> }>()
</script>

<template>
  {{ field.value.toUpperCase() }}
</template>
