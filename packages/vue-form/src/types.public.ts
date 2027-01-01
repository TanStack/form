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
import type { InferredFormApi } from './VueForm/formApiTypes.public'

/**
 * A type helper for forms passed to Vue components or utility functions.
 *
 * Use `TanStackForm` without a type argument to accept any form from
 * `useForm` or `useAppForm`.
 *
 * @typeParam TOptions - The type of the form options. Pass `typeof options`
 * to infer field names and value types from the options returned by
 * `formOptions` or `appFormOptions`.
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * const options = formOptions({ defaultValues: { name: '' } })
 *
 * type MyForm = TanStackForm<typeof options>
 *
 * defineProps<{ form: MyForm }>()
 * </script>
 *
 * <template>
 *   <form.Subscribe :selector="(state) => state.values.name" v-slot="name">
 *     <p>Hello, {{ name.trim() || 'guest' }}!</p>
 *   </form.Subscribe>
 * </template>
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
          TComponents extends AnyVueFormComponentMap
            ? TComponents
            : DefaultVueFormComponentMap
        >
      : never

/**
 * The core form API for any form value and error types.
 *
 * @deprecated Use {@link TanStackForm} for Vue form annotations.
 */
export type AnyFormApi = FormApi<any, any, any>

/**
 * A core field API for any field name, value, and error types.
 *
 * @deprecated Use `ReadonlyFormField` for readers or `FormField` for editors.
 */
export type AnyFieldApi = FieldApi<any, any, FormApi<any, any, any>>
