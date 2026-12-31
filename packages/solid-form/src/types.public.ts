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
import type { InferredFormApi } from './formApiTypes.public'

/**
 * A type helper for forms passed to Solid components or utility functions.
 *
 * Use `TanStackForm` without a type argument to accept any form from
 * `createForm` or `useAppForm`.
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
 * function Greeting(props: { form: MyForm }) {
 *   return (
 *     <props.form.Subscribe selector={(state) => state.values.name}>
 *       {(name) => <p>Hello, {name().trim() || 'guest'}!</p>}
 *     </props.form.Subscribe>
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
 * @deprecated Use {@link TanStackForm} for Solid form annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A core field API for any field name, value, and error types.
 *
 * @deprecated Use {@link SolidFormField} for Solid field annotations.
 */
export type AnyFieldApi = FieldApi<any, any, FormApi<any, any, any>>
