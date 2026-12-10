import type {
  AnyFormOptions,
  FieldApi,
  FormApi,
  FormOptions,
  GetSharedFormErrorTypes,
} from '@tanstack/form-core'
import type {
  AnyVueFormComponentMap,
  DefaultVueFormComponentMap,
} from './AppForm/componentMap.public'
import type { TanStackFormApi } from './VueForm/formApiTypes.public'

/**
 * A type helper for forms passed to reusable Vue components.
 *
 * Use `VueForm<typeof options>` to retain the value type from reusable form
 * options. Use `VueForm` to accept any form from `useForm` or `useAppForm`.
 *
 * @typeParam TOptions - The type of reusable form or app-form options.
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * // Accepts any Vue form.
 * defineProps<{ form: VueForm }>()
 * </script>
 * ```
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * // Keeps the value type from reusable form options.
 * const profileOptions = formOptions({
 *   defaultValues: { name: '' },
 * })
 *
 * type ProfileForm = VueForm<typeof profileOptions>
 *
 * defineProps<{ form: ProfileForm }>()
 * </script>
 * ```
 */
export type VueForm<TOptions extends AnyFormOptions = any> =
  unknown extends TOptions
    ? TanStackFormApi<FormApi<any, any, any>, any>
    : TOptions extends FormOptions<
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
          TComponents extends AnyVueFormComponentMap
            ? TComponents
            : DefaultVueFormComponentMap
        >
      : never

/**
 * A type helper for fields passed to reusable Vue components.
 *
 * The field can come from any form, as long as its value matches the specified
 * type. Omit the type argument to accept any field value.
 *
 * @typeParam TValue - The field value type accepted by the component.
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * // Accepts a field with any value type.
 * defineProps<{ field: VueFormField }>()
 * </script>
 * ```
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * // Accepts a boolean field.
 * defineProps<{ field: VueFormField<boolean> }>()
 * </script>
 * ```
 */
export type VueFormField<TValue = any> = FieldApi<
  TValue,
  any,
  FormApi<any, any, any>
>

/**
 * The core form API for any form value and error types.
 *
 * @deprecated Use {@link VueForm} for Vue form annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A core field API for any field name, value, and error types.
 *
 * @deprecated Use {@link VueFormField} for Vue field annotations.
 */
export type AnyFieldApi = FieldApi<any, any, FormApi<any, any, any>>
