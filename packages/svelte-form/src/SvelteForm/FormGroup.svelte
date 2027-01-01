<script lang="ts">
  import { untrack, type Snippet } from 'svelte'
  import { attachGroupComponents, createFormGroup } from './createFormGroup.public.svelte.js'
  import type { AnyInternalFormApi } from '@tanstack/form-core/internals'

  interface Props {
    form: AnyInternalFormApi & Record<string, any>
    children: Snippet<[any]>
    name: string
    validators?: any
    listeners?: any
    onSubmit?: any
    onSubmitInvalid?: any
  }

  let { children, form, ...groupOptions }: Props = $props()
  const initialForm = untrack(() => form)
  const groupApi = attachGroupComponents(
    createFormGroup(() => ({ ...groupOptions, form: initialForm }) as never),
    initialForm,
  )
</script>

{@render children(groupApi)}
