import type { FieldApi, FormApi } from '@tanstack/form-core'
import type { SvelteFormGroupApi } from '../Components.public.js'
import type { FieldGroupApi } from '../FieldGroup/FieldGroupApi.public.js'
import type { TanStackFormApi } from '../formApiTypes.public.js'

/**
 * The members of a form, a form group and a field group. Registered components
 * sit next to them, so none can take one of these names.
 */
export type ReservedComponentName =
  | keyof TanStackFormApi<FormApi<any, any, any>>
  | keyof SvelteFormGroupApi<
      any,
      any,
      FormApi<any, any, any>,
      Record<never, never>
    >
  | keyof FieldGroupApi<any>

/** The members of a field, which its components sit next to. */
export type ReservedFieldComponentName = keyof FieldApi<
  any,
  any,
  FormApi<any, any, any>
>

/** Form components, each replaced by an error message where its name is taken. */
export type CheckedFormComponents<TComponents, TTaken extends PropertyKey> = {
  [K in keyof TComponents]: K extends TTaken
    ? `"${K & string}" is a member of the form, so a component can't take its name`
    : TComponents[K]
}

/**
 * Field components, each replaced by an error message where its name is taken.
 * Names inside a namespace don't sit on the field itself, so they are free.
 */
export type CheckedFieldComponents<TComponents, TTaken extends PropertyKey> = {
  [K in keyof TComponents]: K extends TTaken
    ? `"${K & string}" is a member of the field, so a field component can't take its name`
    : TComponents[K]
}
