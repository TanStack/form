import type {
  AnyFormOptions,
  FieldApi,
  FormApi,
  FormOptions,
  FormOptionsApi,
  GetSharedFormErrorTypes,
} from '@tanstack/form-core'
import type {
  AnySvelteFormComponentMap,
  DefaultSvelteFormComponentMap,
  SvelteComponentTree,
  SvelteFormComponentMap,
} from './AppForm/componentMap.public.js'
import type { InferredFormApi } from './SvelteForm/formApiTypes.public.js'

type ComponentOrDefault<TComponents> =
  TComponents extends AnySvelteFormComponentMap
    ? TComponents
    : DefaultSvelteFormComponentMap

/** Forms from the same hook share form components but can add different field components. */
type SharedFormComponentMap<
  TComponents = any,
  TFieldComponents extends SvelteComponentTree = any,
> = SvelteFormComponentMap<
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
 * A type helper for forms passed to Svelte components or utility functions.
 *
 * Use `TanStackForm` without a type argument to accept any form from
 * `createForm` or `createAppForm`.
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
 * ```svelte
 * <script lang="ts">
 *   const options = formOptions({ defaultValues: { name: '' } })
 *
 *   type MyForm = TanStackForm<typeof options>
 *
 *   const { form }: { form: MyForm } = $props()
 * </script>
 *
 * <p>Hello, {form.state.values.name.trim() || 'guest'}!</p>
 * ```
 */
export type TanStackForm<
  TOptions extends AnyFormOptions | FormOptionsApi<unknown> = any,
> = unknown extends TOptions
  ? InferredFormApi<FormApi<any, any, any>, SharedFormComponentMap>
  : TOptions extends AnyFormOptions
    ? OptionsInferredForm<TOptions>
    : TOptions extends FormOptionsApi<infer TComponents>
      ? InferredFormApi<
          FormApi<any, any, any>,
          SharedFormComponentMap<TComponents>
        >
      : never

/**
 * The core form API for any form value and error types.
 *
 * @deprecated Use {@link TanStackForm} for Svelte form annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A core field API for any field name, value, and error types.
 *
 * @deprecated Use `ReadonlyFormField` for readers or `FormField` for editors.
 */
export type AnyFieldApi = FieldApi<any, any, FormApi<any, any, any>>
