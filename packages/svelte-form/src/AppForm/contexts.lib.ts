import { getContext } from 'svelte'
import type {
  AnyInternalFieldApi,
  AnyInternalFormApi,
} from '@tanstack/form-core/internals'

export const fieldContextKey = '__tanstack_field_context_key'
// Set only by registered form components, never by `formContext` setters.
export const formContextKey = '__tanstack_form_context_key'

export function useFieldContext(): AnyInternalFieldApi {
  const field = getContext<AnyInternalFieldApi | undefined>(fieldContextKey)
  if (field === undefined) {
    throw new Error(
      'TanStack Form: Field components must be used within a `form.Field` component.',
    )
  }
  return field
}

export function useFormComponentContext(): AnyInternalFormApi {
  const form = getContext<AnyInternalFormApi | undefined>(formContextKey)
  if (form === undefined) {
    throw new Error(
      'TanStack Form: Components prepared with `formComponent.create()` must be rendered within a registered form component.',
    )
  }
  return form
}
