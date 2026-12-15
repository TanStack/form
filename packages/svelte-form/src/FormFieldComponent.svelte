<script lang="ts">
  import type { Component } from 'svelte'

  interface Props {
    tanstackForm: { Field: Component<any> }
    tanstackFieldComponent: Component<any>
    name: string
    validators?: unknown
    listeners?: unknown
    errorVisibility?: unknown
    errorBoundary?: unknown
    [prop: string]: unknown
  }

  const {
    tanstackForm: form,
    tanstackFieldComponent: FieldComponent,
    name,
    validators,
    listeners,
    errorVisibility,
    errorBoundary,
    ...props
  }: Props = $props()

  // An option left out keeps the default of the hook, which an explicit
  // `undefined` would replace.
  const fieldOptions = $derived(
    Object.fromEntries(
      Object.entries({
        validators,
        listeners,
        errorVisibility,
        errorBoundary,
      }).filter(([, value]) => value !== undefined),
    ),
  )
</script>

<form.Field {name} {...fieldOptions}>
  {#snippet children()}
    <FieldComponent {...props} />
  {/snippet}
</form.Field>
