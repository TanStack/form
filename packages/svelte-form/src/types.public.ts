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
} from './AppForm/componentMap.public.js'
import type { TanStackFormApi } from './formApiTypes.public.js'

type ComponentOrDefault<TComponents> =
  TComponents extends AnySvelteFormComponentMap
    ? TComponents
    : DefaultSvelteFormComponentMap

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
 * Use `SvelteForm<typeof options>` to retain the value type from reusable form
 * options. Use `SvelteForm<typeof appFormOptions>` to accept any form of one
 * `createFormHook`, with its registered components. Use `SvelteForm` to accept
 * any form from `createForm` or `useAppForm`.
 *
 * @typeParam TOptions - The type of reusable form options or an
 * `appFormOptions` helper.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   // Accepts any Svelte form.
 *   const { form }: { form: SvelteForm } = $props()
 * </script>
 * ```
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   // Keeps the value type from reusable form options.
 *   const profileOptions = formOptions({
 *     defaultValues: { name: '' },
 *   })
 *
 *   type ProfileForm = SvelteForm<typeof profileOptions>
 *
 *   const { form }: { form: ProfileForm } = $props()
 * </script>
 * ```
 */
export type SvelteForm<
  TOptions extends AnyFormOptions | FormOptionsApi<unknown> = any,
> = unknown extends TOptions
  ? TanStackFormApi<FormApi<any, any, any>, any>
  : TOptions extends AnyFormOptions
    ? OptionsInferredForm<TOptions>
    : TOptions extends FormOptionsApi<infer TComponents>
      ? TanStackFormApi<FormApi<any, any, any>, ComponentOrDefault<TComponents>>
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
