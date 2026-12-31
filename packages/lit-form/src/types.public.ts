import type {
  AnyFormOptions,
  FieldApi,
  FormApi,
  FormOptions,
  GetSharedFormErrorTypes,
} from '@tanstack/form-core'
import type { TanStackFormController } from './tanstack-form-controller'

/**
 * A type helper for form controllers passed to Lit components or utility functions.
 *
 * Use `TanStackForm` without a type argument to accept any
 * `TanStackFormController`.
 *
 * @typeParam TOptions - The type of the form options. Pass `typeof options`
 * to infer field names and value types from the options returned by
 * `formOptions`.
 *
 * @example
 * ```ts
 * const options = formOptions({ defaultValues: { name: '' } })
 *
 * type MyForm = TanStackForm<typeof options>
 *
 * function greeting(form: MyForm) {
 *   return form.subscribe(
 *     (state) => state.values.name,
 *     (name) => html`<p>Hello, ${name.trim() || 'guest'}!</p>`,
 *   )
 * }
 * ```
 */
export type TanStackForm<TOptions extends AnyFormOptions = any> =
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
 * The core form API exposed by a Lit form controller's `api` property.
 *
 * @deprecated Use {@link TanStackForm} for Lit form controller annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A core field API for any field name, value, and error types.
 *
 * @deprecated Use `ReadonlyFormField` for readers or `FormField` for editors.
 */
export type AnyFieldApi = FieldApi<any, any, FormApi<any, any, any>>
