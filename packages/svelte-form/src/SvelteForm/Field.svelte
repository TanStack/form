<script lang="ts">
  import { setContext, untrack, type Snippet } from 'svelte'
  import { fieldContextKey } from '../AppForm/contexts.lib.js'
  import { createField } from './createField.public.svelte.js'
  import type { FieldApiOptions } from '@tanstack/form-core'
  import type { AnyInternalFormApi } from '@tanstack/form-core/internals'

  interface Props extends FieldApiOptions<any, any, any, any, any, any, any, any> {
    form: AnyInternalFormApi
    array?: boolean
    /**
     * Whether to track changes to the array field's meta as well as changes
     * to the array structure. Enable this to display errors or flags such
     * as `field.meta.isBlurred`.
     *
     * This has no effect unless `array` is `true`. Array mode does not
     * subscribe to every change in an item's value.
     *
     * @default false
     */
    subscribeToMeta?: boolean
    children: Snippet<[any]>
  }

  let {
    children,
    array = false,
    subscribeToMeta = false,
    ...fieldOptions
  }: Props = $props()

  const fieldApi = createField(
    () => fieldOptions,
    untrack(() => array),
    () => subscribeToMeta,
  )
  setContext(fieldContextKey, fieldApi)
</script>

{@render children(fieldApi)}
