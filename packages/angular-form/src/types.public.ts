import type {
  AnyFormOptions,
  FieldApi,
  FormApi,
  FormOptions,
  GetSharedFormErrorTypes,
} from '@tanstack/form-core'

/**
 * A type helper for forms passed to Angular components or utility functions.
 *
 * Use `TanStackForm` without a type argument to accept any form from
 * `injectForm`.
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
 * @Component({
 *   selector: 'app-greeting',
 *   imports: [TanStackField],
 *   template: `
 *     <ng-container [tanstackField]="form()" name="name" #field="field">
 *       <p>Hello, {{ field.api.value.trim() || 'guest' }}!</p>
 *     </ng-container>
 *   `,
 * })
 * export class Greeting {
 *   form = input.required<MyForm>()
 * }
 * ```
 */
export type TanStackForm<TOptions extends AnyFormOptions = any> =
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
 * The core form API for any form value and error types.
 *
 * @deprecated Use {@link TanStackForm} for Angular form annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A core field API for any field name, value, and error types.
 *
 * @deprecated Use `ReadonlyFormField` for readers or `FormField` for editors.
 */
export type AnyFieldApi = FieldApi<any, any, FormApi<any, any, any>>
