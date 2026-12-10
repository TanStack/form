import type {
  AnyFormOptions,
  FieldApi,
  FormApi,
  FormOptions,
  GetSharedFormErrorTypes,
} from '@tanstack/form-core'
import type { TanStackFormController } from './tanstack-form-controller.js'

/**
 * A type helper for forms passed to reusable Lit components.
 *
 * Use `LitForm<typeof options>` to retain the value type from reusable form
 * options. Use `LitForm` to accept any form from `TanStackFormController`.
 *
 * @typeParam TOptions - The type of reusable form options.
 *
 * @example
 * ```ts
 * // Accepts any Lit form controller.
 * class SharedForm extends LitElement {
 *   static properties = { form: { attribute: false } }
 *   declare form: LitForm
 * }
 * ```
 *
 * @example
 * ```ts
 * // Keeps the value type from reusable form options.
 * const profileOptions = formOptions({
 *   defaultValues: { name: '' },
 * })
 *
 * type ProfileForm = LitForm<typeof profileOptions>
 *
 * class ProfileFormElement extends LitElement {
 *   static properties = { form: { attribute: false } }
 *   declare form: ProfileForm
 * }
 * ```
 */
export type LitForm<TOptions extends AnyFormOptions = any> =
  unknown extends TOptions
    ? TanStackFormController<any, any, any, any, any, any>
    : TOptions extends FormOptions<
          infer TFormData,
          any,
          infer TValidators,
          infer TSubmitReturn,
          any,
          infer TSubmitMeta
        >
      ? // Erase configuration generics so component-level submit handlers remain
        // assignable through update(), while preserving shared public errors.
        TanStackFormController<
          TFormData,
          any,
          any,
          any,
          GetSharedFormErrorTypes<TValidators, TSubmitReturn>,
          TSubmitMeta
        >
      : never

/**
 * A type helper for fields passed to reusable Lit components.
 *
 * The field can come from any form, as long as its value matches the specified
 * type. Omit the type argument to accept any field value.
 *
 * @typeParam TValue - The field value type accepted by the component.
 *
 * @example
 * ```ts
 * // Accepts a field with any value type.
 * class SharedField extends LitElement {
 *   static properties = { field: { attribute: false } }
 *   declare field: LitFormField
 * }
 * ```
 *
 * @example
 * ```ts
 * // Accepts a boolean field.
 * class BooleanField extends LitElement {
 *   static properties = { field: { attribute: false } }
 *   declare field: LitFormField<boolean>
 * }
 * ```
 */
export type LitFormField<TValue = any> = FieldApi<
  string,
  TValue,
  any,
  FormApi<any, any, any>
>

/**
 * The core form API exposed by a Lit form controller's `api` property.
 *
 * @deprecated Use {@link LitForm} for Lit form controller annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A core field API for any field name, value, and error types.
 *
 * @deprecated Use {@link LitFormField} for Lit field annotations.
 */
export type AnyFieldApi = FieldApi<any, any, any, FormApi<any, any, any>>
