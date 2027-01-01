import { createContext, useContext } from 'react'
import type {
  AnyInternalFieldApi,
  AnyInternalFormApi,
} from '@tanstack/form-core/internals'

export const FieldContext = createContext<AnyInternalFieldApi | null>(null)
export const FormContext = createContext<AnyInternalFormApi | null>(null)

export function useFormContext() {
  const form = useContext(FormContext)
  if (form === null) {
    throw new Error(
      'TanStack Form: `useFormContext()` must be used within a `Provider` returned by `formContext.create()` or a registered form component.',
    )
  }

  return form
}
