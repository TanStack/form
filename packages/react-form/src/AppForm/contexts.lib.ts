import { createContext, useContext } from 'react'
import type {
  AnyInternalFieldApi,
  AnyInternalFormApi,
} from '@tanstack/form-core/internals'

export const FieldContext = createContext<AnyInternalFieldApi | null>(null)
export const FormContext = createContext<AnyInternalFormApi | null>(null)

export function useFormComponentContext(): AnyInternalFormApi {
  const form = useContext(FormContext)
  if (form === null) {
    throw new Error(
      'TanStack Form: Components prepared with `formComponent.create()` must be rendered within a registered form component.',
    )
  }

  return form
}

export function useFormContext() {
  const form = useContext(FormContext)
  if (form === null) {
    throw new Error(
      'TanStack Form: `useFormContext()` must be used within a `Provider` returned by `formContext.create()` or a registered form component.',
    )
  }

  return form
}

export function useFieldContext(): AnyInternalFieldApi {
  const field = useContext(FieldContext)
  if (field === null) {
    throw new Error(
      'TanStack Form: Pass the field prop directly or render the registered component through its field.',
    )
  }

  return field
}
