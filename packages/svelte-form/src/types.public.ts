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
import type { TanStackFormApi } from './SvelteForm/formApiTypes.public.js'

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
 * A type helper for forms passed to reusable Svelte components.
 *
 * Use `SvelteForm` to accept any Svelte form. If the component needs
 * specific fields, use `SvelteForm<typeof options>` to preserve the field
 * names and value types inferred from `formOptions`.
 *
 * @typeParam TOptions - The type of a reusable options object or of the
 * `appFormOptions` function returned by `createFormHook`.
 *
 * @example
 * ```ts
 * // A reset button can reset any Svelte form.
 * type ResetButtonProps = { form: SvelteForm }
 *
 * // A profile editor needs a specific form
 * const profileOptions = formOptions({ defaultValues: { name: '' } })
 * type ProfileProps = { form: SvelteForm<typeof profileOptions> }
 * ```
 */
export type SvelteForm<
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
 * A type helper for fields passed to reusable Svelte components.
 *
 * The field can come from any form, as long as its value matches the specified
 * type. Omit the type argument to accept any field value.
 *
 * @typeParam TValue - The field value type accepted by the component.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   // Accepts a field with any value type.
 *   const { field }: { field: SvelteFormField } = $props()
 * </script>
 * ```
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   // Accepts a boolean field.
 *   const { field }: { field: SvelteFormField<boolean> } = $props()
 * </script>
 * ```
 */
export type SvelteFormField<TValue = any> = FieldApi<
  TValue,
  any,
  FormApi<any, any, any>
>

/**
 * The core form API for any form value and error types.
 *
 * @deprecated Use {@link SvelteForm} for Svelte form annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A core field API for any field name, value, and error types.
 *
 * @deprecated Use {@link SvelteFormField} for Svelte field annotations.
 */
export type AnyFieldApi = FieldApi<any, any, FormApi<any, any, any>>
