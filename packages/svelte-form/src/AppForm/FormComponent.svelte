<script lang="ts">
  import { setContext, untrack, type Component } from 'svelte'
  import { formContextKey } from '../context-keys.js'

  interface Props {
    form: unknown
    component: Component<any>
    props: Record<string, unknown>
  }

  const { form, component: FormComponent, props }: Props = $props()
  setContext(formContextKey, untrack(() => form))

  let instance: any

  /** Returns the exports of the rendered component. */
  export function getExports(): Record<PropertyKey, unknown> | undefined {
    return instance
  }
</script>

<!-- Spreads the caller's props object, not a rest prop, to keep `bind:` setters. -->
<FormComponent {...props} bind:this={instance} />
