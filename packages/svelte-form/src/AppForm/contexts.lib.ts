import { getContext } from 'svelte'
import { fieldContextKey, formContextKey } from '../context-keys.js'
import type {
  AnyInternalFieldApi,
  AnyInternalFormApi,
} from '@tanstack/form-core/internals'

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

// The pair's own setter wins over a registered form component.
export function useFormContext(key: symbol): AnyInternalFormApi {
  const form =
    getContext<AnyInternalFormApi | undefined>(key) ??
    getContext<AnyInternalFormApi | undefined>(formContextKey)
  if (form === undefined) {
    throw new Error(
      'TanStack Form: The getter of `formContext.create()` must be used below its setter or within a registered form component.',
    )
  }
  return form
}
