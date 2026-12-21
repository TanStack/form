import type {
  AnySvelteFormComponentMap,
  SvelteComponentTree,
  SvelteFormComponents,
} from './componentMap.public.js'
import type { CompatibleFormComponents } from './formComponent.public.js'
import type { TanStackFormApi } from '../formApiTypes.public.js'
import type { DefineFieldGroupFn } from '../FieldGroup/withFields.public.js'
import type {
  FormApi,
  FormOptions,
  FormOptionsApi,
  GetFormErrorTypes,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'

/**
 * Configures the components and reusable defaults returned by
 * `createFormHook`.
 *
 * Form core resolves defaults against local options. Omitted local properties
 * inherit their defaults. Explicit `undefined` clears defaults only with `replaceDefault`. Listener arrays and
 * invalid-submit callbacks can compose using `{ value, behaviour }`.
 *
 * @example
 * ```ts
 * const { useAppForm } = createFormHook({
 *   formComponents: {
 *     SubmitButton,
 *   },
 *   fieldComponents: {
 *     inputs: {
 *       TextField,
 *     },
 *   },
 *   defaultOptions: {
 *     forms: {
 *       errorVisibility: ({ fieldState }) => fieldState.meta.isBlurred,
 *     },
 *     fields: {
 *       listeners: {
 *         value: [auditListener],
 *         behaviour: 'defaultFirst',
 *       },
 *     },
 *   },
 * })
 *
 * // Form components are flat; field components retain their namespaces:
 * // <form.SubmitButton />
 * // <field.inputs.TextField />
 * ```
 *
 * @typeParam TFormComponents - Library-managed. Do not specify explicitly.
 * @typeParam TFieldComponents - Library-managed. Do not specify explicitly.
 */
export interface CreateFormHookOptions<
  in out TFormComponents extends SvelteFormComponents = Record<never, never>,
  in out TFieldComponents extends SvelteComponentTree = Record<never, never>,
> {
  formComponents?: TFormComponents &
    CompatibleFormComponents<
      NoInfer<TFormComponents>,
      TFormComponents,
      TFieldComponents
    >
  fieldComponents?: TFieldComponents
  /**
   * Setup-time defaults for forms, rendered fields and array fields, and form
   * groups. Field defaults also apply to group subfields rendered through
   * either the form or group API.
   *
   * Omitted local properties inherit their defaults. Explicit `undefined` clears
   * listener or invalid-submit defaults only with `replaceDefault`.
   * Listener arrays and invalid-submit callbacks accept
   * `{ value, behaviour }` defaults to select `replaceDefault`, `defaultFirst`,
   * or `localFirst`. Bare defaults use `replaceDefault`.
   */
  defaultOptions?: TanStackFormDefaultOptions
}

export type UseAppFormHook<TComponents extends AnySvelteFormComponentMap> = <
  TFormData,
  const TValidatorConfig extends unknown[],
  TValidators,
  // void lets omitted onSubmit resolve to no error type
  TSubmitReturn = void,
  TSubmitMeta = undefined,
>(
  options: () => FormOptions<
    TFormData,
    TValidatorConfig,
    TValidators,
    TSubmitReturn,
    unknown,
    TSubmitMeta
  >,
) => TanStackFormApi<
  FormApi<
    TFormData,
    GetFormErrorTypes<TValidators, TSubmitReturn>,
    TSubmitMeta
  >,
  TComponents
>

/**
 * App Form hooks and helpers bound to the components registered with
 * `createFormHook`.
 *
 * @typeParam TComponents - Library-managed. Do not specify explicitly.
 */
export interface AppFormHookResult<
  TComponents extends AnySvelteFormComponentMap,
> {
  /**
   * Defines reusable form options that retain the components registered with
   * `createFormHook`.
   *
   * Use the result with `SvelteForm` when a child component needs the type of
   * one known App Form, including its registered field and form components.
   */
  appFormOptions: FormOptionsApi<TComponents>
  /**
   * Defines a field group whose fields expose the field components registered
   * with `createFormHook`.
   */
  defineAppFieldGroup: DefineFieldGroupFn<TComponents['fieldComponents']>
  /**
   * Creates a Svelte form API extended with the field and form components
   * registered with `createFormHook`.
   */
  useAppForm: UseAppFormHook<TComponents>
}
