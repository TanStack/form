import type {
  AnyFormOptions,
  FieldApi,
  FormApi,
  FormOptions,
  FormOptionsApi,
  GetSharedFormErrorTypes,
} from '@tanstack/form-core'
import type {
  AnyReactFormComponentMap,
  DefaultReactFormComponentMap,
  ReactComponentTree,
  ReactFormComponentMap,
} from './AppForm/componentMap.public'
import type { TanStackFormApi } from './ReactForm/formApiTypes.public'

type ComponentOrDefault<TComponents> =
  TComponents extends AnyReactFormComponentMap
    ? TComponents
    : DefaultReactFormComponentMap

/** Forms from the same hook share form components but can add different field components. */
type SharedFormComponentMap<
  TComponents = any,
  TFieldComponents extends ReactComponentTree = any,
> = ReactFormComponentMap<
  ComponentOrDefault<TComponents>['formComponents'],
  TFieldComponents
>

type OptionsInferredForm<TOptions extends AnyFormOptions> =
  TOptions extends FormOptions<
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
        ComponentOrDefault<TComponents>
      >
    : never

/**
 * A type helper for forms passed to reusable React components.
 *
 * Use `ReactForm<typeof options>` to retain the value type from reusable form
 * options. Use `ReactForm` to accept any form from `useForm` or `useAppForm`.
 *
 * @typeParam TOptions - The type of reusable form options or an `appFormOptions`
 * helper.
 *
 * @example
 * ```tsx
 * // Accepts any React form.
 * function SharedForm({ form }: { form: ReactForm }) {
 *   // ...
 *   return null
 * }
 *
 * // Keeps the value type from reusable form options.
 * const profileOptions = formOptions({
 *   defaultValues: { name: '' },
 * })
 *
 * type ProfileForm = ReactForm<typeof profileOptions>
 *
 * function ProfileForm({ form }: { form: ProfileForm }) {
 *   // ...
 *   return null
 * }
 * ```
 */
export type ReactForm<
  TOptions extends AnyFormOptions | FormOptionsApi<unknown> = any,
> = unknown extends TOptions
  ? TanStackFormApi<FormApi<any, any, any>, SharedFormComponentMap>
  : TOptions extends AnyFormOptions
    ? OptionsInferredForm<TOptions>
    : TOptions extends FormOptionsApi<infer TComponents>
      ? TanStackFormApi<
          FormApi<any, any, any>,
          SharedFormComponentMap<TComponents>
        >
      : never

/**
 * A type helper for fields passed to reusable React components.
 *
 * The field can come from any form, as long as its value matches the specified
 * type. Omit the type argument to accept any field value.
 *
 * @typeParam TValue - The field value type accepted by the component.
 *
 * @example
 * ```tsx
 * // Accepts a field with any value type.
 * function SharedField({ field }: { field: ReactFormField }) {
 *   // ...
 *   return null
 * }
 *
 * // Accepts a boolean field.
 * function BooleanField({ field }: { field: ReactFormField<boolean> }) {
 *   // ...
 *   return null
 * }
 * ```
 */
export type ReactFormField<TValue = any> = FieldApi<
  TValue,
  any,
  FormApi<any, any, any>
>

/**
 * The core form API for any form value and error types.
 *
 * @deprecated Use {@link ReactForm} for React form annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A field API for any field name, value, and error types.
 *
 * @deprecated Use {@link ReactFormField} for React field annotations.
 */
export type AnyFieldApi = FieldApi<any, any, FormApi<any, any, any>>
