import type {
  AnyFormOptions,
  FieldApi,
  FormApi,
  FormOptions,
  GetSharedFormErrorTypes,
} from '@tanstack/form-core'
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
 * The core form API for any form value and error types.
 *
 * @deprecated Use {@link TanStackForm} for Solid form annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A core field API for any field name, value, and error types.
 *
 * @deprecated Use `Accessor<ReadonlyFormField>` for readers or `Accessor<FormField<T>>` for editors.
 */
export type AnyFieldApi = FieldApi<any, any, FormApi<any, any, any>>
