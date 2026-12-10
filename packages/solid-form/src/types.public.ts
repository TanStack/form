import type {
  AnyFormOptions,
  FieldApi,
  FormApi,
  FormOptions,
  GetSharedFormErrorTypes,
} from '@tanstack/form-core'
import type { Accessor } from 'solid-js'
import type {
  AnySolidFormComponentMap,
  DefaultSolidFormComponentMap,
} from './AppForm/componentMap.public'
import type { TanStackFormApi } from './formApiTypes.public'

/**
 * A type helper for forms passed to reusable Solid components.
 *
 * Use `SolidForm<typeof options>` to retain the value type from reusable form
 * options. Use `SolidForm` to accept any form from `createForm` or `useAppForm`.
 *
 * @typeParam TOptions - The type of reusable form or app-form options.
 *
 * @example
 * ```tsx
 * // Accepts any Solid form.
 * function SharedForm(props: { form: SolidForm }) {
 *   // ...
 *   return null
 * }
 *
 * // Keeps the value type from reusable form options.
 * const profileOptions = formOptions({
 *   defaultValues: { name: '' },
 * })
 *
 * type ProfileForm = SolidForm<typeof profileOptions>
 *
 * function ProfileForm(props: { form: ProfileForm }) {
 *   // ...
 *   return null
 * }
 * ```
 */
export type SolidForm<TOptions extends AnyFormOptions = any> =
  unknown extends TOptions
    ? TanStackFormApi<FormApi<any, any, any>, any>
    : TOptions extends FormOptions<
          infer TFormData,
          any,
          infer TFormValidators,
          infer TSubmitReturn,
          infer TComponents,
          infer TSubmitMeta
        >
      ? TanStackFormApi<
          FormApi<
            TFormData,
            GetSharedFormErrorTypes<TFormValidators, TSubmitReturn>,
            TSubmitMeta
          >,
          TComponents extends AnySolidFormComponentMap
            ? TComponents
            : DefaultSolidFormComponentMap
        >
      : never

/**
 * A type helper for field accessors passed to reusable Solid components.
 *
 * The field can come from any form, as long as its value matches the specified
 * type. Omit the type argument to accept any field value.
 *
 * @typeParam TValue - The field value type accepted by the component.
 *
 * @example
 * ```tsx
 * // Accepts a field with any value type.
 * function SharedField(props: { field: SolidFormField }) {
 *   // ...
 *   return null
 * }
 *
 * // Accepts a boolean field.
 * function BooleanField(props: { field: SolidFormField<boolean> }) {
 *   // ...
 *   return null
 * }
 * ```
 */
export type SolidFormField<TValue = any> = Accessor<
  FieldApi<TValue, any, FormApi<any, any, any>>
>

/**
 * The core form API for any form value and error types.
 *
 * @deprecated Use {@link SolidForm} for Solid form annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A core field API for any field name, value, and error types.
 *
 * @deprecated Use {@link SolidFormField} for Solid field annotations.
 */
export type AnyFieldApi = FieldApi<any, any, FormApi<any, any, any>>
