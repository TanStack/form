<script lang="ts">
  import { setContext, untrack, type Component } from 'svelte'
  import { formContextKey } from '../context-keys.js'

  interface Props {
    tanstackForm: unknown
    tanstackFormComponent: Component<any>
    [prop: string]: unknown
  }

  const {
    tanstackForm,
    tanstackFormComponent: FormComponent,
    ...props
  }: Props = $props()
  setContext(formContextKey, untrack(() => tanstackForm))
</script>

<FormComponent {...props} />
