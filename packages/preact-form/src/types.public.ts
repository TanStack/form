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
 * The core form API for any form value and error types.
 *
 * @deprecated Use {@link TanStackForm} for Preact form annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A field API for any field name, value, and error types.
 *
 * @deprecated Use `ReadonlyFormField` for readers or `FormField` for editors.
 */
export type AnyFieldApi = FieldApi<any, any, FormApi<any, any, any>>
