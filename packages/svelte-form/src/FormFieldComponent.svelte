<script lang="ts">
  import type { Component } from 'svelte'

  interface Props {
    form: Record<string, any>
    component: Component<any>
    props: Record<string, unknown>
  }

  const { form, component: FieldComponent, props }: Props = $props()

  const optionKeys = [
    'validators',
    'listeners',
    'errorVisibility',
    'errorBoundary',
  ]
  // An option left out keeps the default of the hook, which an explicit
  // `undefined` replaces.
  const fieldOptions = $derived(
    Object.fromEntries(
      optionKeys.filter((key) => key in props).map((key) => [key, props[key]]),
    ),
  )

  let instance: any
  export function getExports(): Record<PropertyKey, unknown> | undefined {
    return instance
  }
</script>

<form.Field name={props.name} {...fieldOptions}>
  {#snippet children()}
    <!-- The component gets every prop, and the caller's props object keeps
    `bind:` setters. Its exports reach the caller's `bind:this`. -->
    <FieldComponent {...props} bind:this={instance} />
  {/snippet}
</form.Field>
