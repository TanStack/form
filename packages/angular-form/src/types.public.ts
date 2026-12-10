import type {
  AnyFormOptions,
  FieldApi,
  FormApi,
  FormOptions,
  GetSharedFormErrorTypes,
} from '@tanstack/form-core'

/**
 * A type helper for forms passed to reusable Angular components.
 *
 * Use `AngularForm<typeof options>` to retain the value type from reusable form
 * options. Use `AngularForm` to accept any form from `injectForm`.
 *
 * @typeParam TOptions - The type of reusable form options.
 *
 * @example
 * ```ts
 * // Accepts any Angular form.
 * @Component({ selector: 'app-shared-form', template: '' })
 * export class SharedForm {
 *   form = input.required<AngularForm>()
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
 * type ProfileForm = AngularForm<typeof profileOptions>
 *
 * @Component({ selector: 'app-profile-form', template: '' })
 * export class ProfileFormComponent {
 *   form = input.required<ProfileForm>()
 * }
 * ```
 */
export type AngularForm<TOptions extends AnyFormOptions = any> =
  unknown extends TOptions
    ? FormApi<any, any, any>
    : TOptions extends FormOptions<
          infer TFormData,
          any,
          infer TValidators,
          infer TSubmitReturn,
          any,
          infer TSubmitMeta
        >
      ? FormApi<
          TFormData,
          GetSharedFormErrorTypes<TValidators, TSubmitReturn>,
          TSubmitMeta
        >
      : never

/**
 * A type helper for fields passed to reusable Angular components.
 *
 * The field can come from any form, as long as its value matches the specified
 * type. Omit the type argument to accept any field value.
 *
 * @typeParam TValue - The field value type accepted by the component.
 *
 * @example
 * ```ts
 * // Accepts a field with any value type.
 * @Component({ selector: 'app-shared-field', template: '' })
 * export class SharedField {
 *   field = input.required<AngularFormField>()
 * }
 * ```
 *
 * @example
 * ```ts
 * // Accepts a boolean field.
 * @Component({ selector: 'app-boolean-field', template: '' })
 * export class BooleanField {
 *   field = input.required<AngularFormField<boolean>>()
 * }
 * ```
 */
export type AngularFormField<TValue = any> = FieldApi<
  string,
  TValue,
  any,
  FormApi<any, any, any>
>

/**
 * The core form API for any form value and error types.
 *
 * @deprecated Use {@link AngularForm} for Angular form annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A core field API for any field name, value, and error types.
 *
 * @deprecated Use {@link AngularFormField} for Angular field annotations.
 */
export type AnyFieldApi = FieldApi<any, any, any, FormApi<any, any, any>>
