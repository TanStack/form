<script setup lang="ts">
import type { FormField } from '../../../src'

defineProps<{ field: FormField<string> }>()
</script>

<template>
  <button @click="field.handleChange('')">Clear</button>
</template>
