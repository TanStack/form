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
  TValue,
  any,
  FormApi<any, any, any>
>

/**
 * The core form API for any form value and error types.
 *
 * @deprecated Use {@link TanStackForm} for Angular form annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A core field API for any field name, value, and error types.
 *
 * @deprecated Use {@link AngularFormField} for Angular field annotations.
 */
export type AnyFieldApi = FieldApi<any, any, FormApi<any, any, any>>
