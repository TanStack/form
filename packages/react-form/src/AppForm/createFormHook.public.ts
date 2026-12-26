import { formOptions } from '@tanstack/form-core'
import { useInternalForm } from '../ReactForm/ReactFormApi.lib'
import { defineFieldGroup } from '../FieldGroup/withFields.public'
import { createAppFormInitializer } from './initializeAppForm.lib'
import type {
  BoundFormComponents,
  CompatibleFormComponents,
} from './helpers/formComponent.public'
import type {
  AnyReactFormComponentMap,
  ReactComponentTree,
  ReactFormComponents,
} from './componentMap.public'
import type { AppFormOptions, AppFormOptionsApi } from './appFormOptions.public'
import type { WithLocalFields } from '../utils.lib'
import type { TanStackFormApi } from '../ReactForm/formApiTypes.public'
import type { DefineFieldGroupFn } from '../FieldGroup/withFields.public'
import type {
  FormApi,
  FormOptions,
  GetFormErrorTypes,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'

/**
 * Configures the components and reusable defaults returned by
 * `createFormHook`.
 *
 * Form core resolves defaults against the corresponding local options.
 * Omitted local properties inherit their defaults. Explicit `undefined` clears
 * listener or invalid-submit defaults only with `replaceDefault`.
 * Listeners and invalid-submit callbacks can compose using a default wrapper
 * with `value` and `behaviour`.
 *
 * @example
 * ```tsx
 * const { fieldComponent } = getFormHookHelpers()
 * const { useAppForm } = createFormHook({
 *   formComponents: {
 *     SubmitButton,
 *   },
 *   fieldComponents: {
 *     inputs: fieldComponent.namespace({ TextField }),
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
  in out TFormComponents extends ReactFormComponents = Record<never, never>,
  in out TFieldComponents extends ReactComponentTree = Record<never, never>,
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

export type UseAppFormHook<
  in out TComponents extends AnyReactFormComponentMap,
> = <
  TFormData,
  const TValidatorConfig extends unknown[],
  TValidators,
  // void lets omitted onSubmit resolve to no error type
  TSubmitReturn = void,
  TSubmitMeta = undefined,
  const TLocalFields extends ReactComponentTree | undefined = undefined,
>(
  options: AppFormOptions<
    TFormData,
    TValidatorConfig,
    TValidators,
    TSubmitReturn,
    TSubmitMeta,
    TLocalFields
  >,
) => TanStackFormApi<
  FormApi<
    TFormData,
    GetFormErrorTypes<TValidators, TSubmitReturn>,
    TSubmitMeta
  >,
  WithLocalFields<TComponents, TLocalFields>
>

/**
 * App Form hooks and helpers bound to the components registered with
 * `createFormHook`.
 *
 * @typeParam TComponents - Library-managed. Do not specify explicitly.
 */
export interface AppFormHookResult<
  in out TComponents extends AnyReactFormComponentMap,
> {
  /**
   * Defines reusable form options that retain the components registered with
   * `createFormHook`.
   *
   * Use the result with `ReactForm` when a child component needs the type
   * of one known App Form, including its registered field and form components.
   *
   * @example
   * ```tsx
   * const profileOptions = appFormOptions({
   *   defaultValues: { name: '' },
   * })
   *
   * type ProfileForm = ReactForm<typeof profileOptions>
   *
   * function NameField({ form }: { form: ProfileForm }) {
   *   return (
   *     <form.Field name="name">
   *       {(field) => <field.TextField label="Name" />}
   *     </form.Field>
   *   )
   * }
   * ```
   */
  appFormOptions: AppFormOptionsApi<TComponents>
  /**
   * Defines a field group whose fields expose the field components registered
   * with `createFormHook`.
   *
   * @example
   * ```tsx
   * const { defineAppFieldGroup } = createFormHook({
   *   fieldComponents: {
   *     TextField,
   *   },
   *   formComponents: {},
   * })
   *
   * const passwordFieldGroup = defineAppFieldGroup(({ strict }) => ({
   *   password: strict<string>(),
   *   confirmPassword: strict<string>(),
   * }))
   *
   * interface PasswordFieldsProps {
   *   fields: typeof passwordFieldGroup.fields
   * }
   *
   * function PasswordFields({ fields }: PasswordFieldsProps) {
   *   return (
   *     <>
   *       <fields.Field name="password">
   *         {(field) => <field.TextField label="Password" />}
   *       </fields.Field>
   *       <fields.Field name="confirmPassword">
   *         {(field) => (
   *           <field.TextField label="Confirm password" />
   *         )}
   *       </fields.Field>
   *     </>
   *   )
   * }
   * ```
   */
  defineAppFieldGroup: DefineFieldGroupFn<TComponents['fieldComponents']>
  /**
   * Creates a React form API extended with the field and form components
   * registered with `createFormHook`.
   *
   * Form data, validators, and submission results are inferred from the passed
   * options.
   *
   * @example
   * ```tsx
   * function ProfileForm() {
   *   const form = useAppForm({
   *     defaultValues: { name: '' },
   *   })
   *
   *   return (
   *     <form.Field name="name">
   *       {(field) => <field.TextField label="Name" />}
   *     </form.Field>
   *   )
   * }
   * ```
   */
  useAppForm: UseAppFormHook<TComponents>
}

export function createFormHook<
  const TFormComponents extends ReactFormComponents = Record<never, never>,
  const TFieldComponents extends ReactComponentTree = Record<never, never>,
>(
  createOptions: CreateFormHookOptions<TFormComponents, TFieldComponents>,
): AppFormHookResult<{
  formComponents: BoundFormComponents<TFormComponents>
  fieldComponents: TFieldComponents
}> {
  const initializeAppForm = createAppFormInitializer(createOptions)

  function useExtendedForm(
    hookOptions: FormOptions<any, any, any, any, unknown, any>,
  ) {
    const form = useInternalForm(hookOptions, initializeAppForm)
    return form
  }
  const useAppForm = useExtendedForm as never as UseAppFormHook<{
    formComponents: BoundFormComponents<TFormComponents>
    fieldComponents: TFieldComponents
  }>

  return {
    appFormOptions: formOptions as never,
    defineAppFieldGroup: defineFieldGroup as never,
    useAppForm,
  }
}
