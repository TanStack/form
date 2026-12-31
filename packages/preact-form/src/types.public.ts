import type {
  AnyFormOptions,
  FieldApi,
  FormApi,
  FormOptions,
  GetSharedFormErrorTypes,
} from '@tanstack/form-core'
import type {
  AnyPreactFormComponentMap,
  DefaultPreactFormComponentMap,
} from './AppForm/componentMap.public'
import type { InferredFormApi } from './PreactForm/formApiTypes.public'

/**
 * A type helper for forms passed to Preact components or utility functions.
 *
 * Use `TanStackForm` without a type argument to accept any form from
 * `useForm` or `useAppForm`.
 *
 * @typeParam TOptions - The type of the form options. Pass `typeof options`
 * to infer field names and value types from the options returned by
 * `formOptions` or `appFormOptions`.
 *
 * @example
 * ```tsx
 * const options = formOptions({ defaultValues: { name: '' } })
 *
 * type MyForm = TanStackForm<typeof options>
 *
 * function Greeting({ form }: { form: MyForm }) {
 *   return (
 *     <form.Subscribe selector={(state) => state.values.name}>
 *       {(name) => <p>Hello, {name.trim() || 'guest'}!</p>}
 *     </form.Subscribe>
 *   )
 * }
 * ```
 */
export type TanStackForm<TOptions extends AnyFormOptions = any> =
  unknown extends TOptions
    ? InferredFormApi<FormApi<any, any, any>, any>
    : TOptions extends FormOptions<
          infer TFormData,
          any,
          infer TFormValidators,
          infer TSubmitReturn,
          infer TComponents,
          infer TSubmitMeta
        >
      ? InferredFormApi<
          FormApi<
            TFormData,
            GetSharedFormErrorTypes<TFormValidators, TSubmitReturn>,
            TSubmitMeta
          >,
          TComponents extends AnyPreactFormComponentMap
            ? TComponents
            : DefaultPreactFormComponentMap
        >
      : never

/**
 * A type helper for fields passed to reusable Preact components.
 *
 * The field can come from any form, as long as its value matches the specified
 * type. Omit the type argument to accept any field value.
 *
 * @typeParam TValue - The field value type accepted by the component.
 *
 * @example
 * ```tsx
 * // Accepts a field with any value type.
 * function SharedField({ field }: { field: PreactFormField }) {
 *   // ...
 *   return null
 * }
 *
 * // Accepts a boolean field.
 * function BooleanField({ field }: { field: PreactFormField<boolean> }) {
 *   // ...
 *   return null
 * }
 * ```
 */
export type PreactFormField<TValue = any> = FieldApi<
  TValue,
  any,
  FormApi<any, any, any>
>

/**
 * The core form API for any form value and error types.
 *
 * @deprecated Use {@link TanStackForm} for Preact form annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A field API for any field name, value, and error types.
 *
 * @deprecated Use {@link PreactFormField} for Preact field annotations.
 */
export type AnyFieldApi = FieldApi<any, any, FormApi<any, any, any>>
