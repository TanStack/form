import type { AppFormOptionsApi } from './AppForm/appFormOptions.public'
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
  ReactFormComponentMap,
} from './AppForm/componentMap.public'
import type { InferredFormApi } from './ReactForm/formApiTypes.public'

type ComponentOrDefault<TComponents> =
  TComponents extends AnyReactFormComponentMap
    ? TComponents
    : DefaultReactFormComponentMap

/** Forms from the same hook share form components but can add different field components. */
type SharedFormComponentMap<TComponents = any> = ReactFormComponentMap<
  ComponentOrDefault<TComponents>['formComponents'],
  any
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
    ? InferredFormApi<
        FormApi<
          TFormData,
          GetSharedFormErrorTypes<TFormValidators, TSubmitReturn>,
          TSubmitMeta
        >,
        ComponentOrDefault<TComponents>
      >
    : never

/**
 * A type helper for forms passed to React components or utility functions.
 *
 * Use `TanStackForm` without a type argument to accept any form from
 * `useForm` or `useAppForm`.
 *
 * @typeParam TOptions - The type of the form options or the hook's
 * `appFormOptions` function.
 *
 * - Pass `typeof options` to infer field names and value types from the options
 *   returned by `formOptions` or `appFormOptions`.
 * - Pass `typeof appFormOptions` to access the hook's
 *   registered form components even when forms have different fields.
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
export type TanStackForm<
  TOptions extends
    AnyFormOptions | FormOptionsApi<unknown> | AppFormOptionsApi<unknown> = any,
> = unknown extends TOptions
  ? InferredFormApi<FormApi<any, any, any>, SharedFormComponentMap>
  : TOptions extends AnyFormOptions
    ? OptionsInferredForm<TOptions>
    : TOptions extends
          | AppFormOptionsApi<infer TComponents>
          | FormOptionsApi<infer TComponents>
      ? InferredFormApi<
          FormApi<any, any, any>,
          SharedFormComponentMap<TComponents>
        >
      : never

/**
 * The core form API for any form value and error types.
 *
 * @deprecated Use {@link TanStackForm} for React form annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A field API for any field name, value, and error types.
 *
 * @deprecated Use `ReadonlyFormField` for readers or `FormField` for editors.
 */
export type AnyFieldApi = FieldApi<any, any, FormApi<any, any, any>>
