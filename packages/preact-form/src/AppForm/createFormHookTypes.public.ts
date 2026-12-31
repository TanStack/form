import type {
  AnyPreactFormComponentMap,
  PreactFormComponentMap,
} from './componentMap.public'
import type { PreactAppFormApi } from './PreactAppFormApi.public'
import type { DefineFieldGroupFn } from '../FieldGroup/withFields.public'
import type { FunctionComponent } from 'preact/compat'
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
 * inherit their defaults. Explicit `undefined` clears the default only with `replaceDefault`. Listener arrays and
 * invalid-submit callbacks can compose using `{ value, behaviour }`.
 *
 * @example
 * ```tsx
 * const { useAppForm } = createFormHook({
 *   formComponents: {},
 *   fieldComponents: {
 *     TextField,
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
 * ```
 *
 * @typeParam TFormComponents - Library-managed. Do not specify explicitly.
 * @typeParam TFieldComponents - Library-managed. Do not specify explicitly.
 */
export interface CreateFormHookOptions<
  in out TFormComponents extends Record<string, FunctionComponent<any>>,
  in out TFieldComponents extends Record<string, FunctionComponent<any>>,
> extends PreactFormComponentMap<TFormComponents, TFieldComponents> {
  /**
   * Setup-time defaults for forms, rendered fields and array fields, and form
   * groups. Field defaults also apply to group subfields rendered through
   * either the form or group API.
   *
   * Omitted local properties inherit their defaults. Explicit `undefined` clears the defaults only with `replaceDefault`.
   * Listener arrays and invalid-submit callbacks accept
   * `{ value, behaviour }` defaults to select `replaceDefault`, `defaultFirst`,
   * or `localFirst`. Bare defaults use `replaceDefault`.
   */
  defaultOptions?: TanStackFormDefaultOptions
}

export type UseAppFormHook<
  in out TComponents extends AnyPreactFormComponentMap,
> = <
  TFormData,
  const TValidatorConfig extends unknown[],
  TValidators,
  TSubmitReturn,
  TSubmitMeta = undefined,
>(
  options: FormOptions<
    TFormData,
    TValidatorConfig,
    TValidators,
    TSubmitReturn,
    unknown,
    TSubmitMeta
  >,
) => PreactAppFormApi<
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
  in out TComponents extends AnyPreactFormComponentMap,
> {
  /**
   * Defines reusable form options that retain the components registered with
   * `createFormHook`.
   *
   * Use the result with `TanStackForm` when a child component needs the type
   * of one known App Form, including its registered field and form components.
   *
   * @example
   * ```tsx
   * const profileOptions = appFormOptions({
   *   defaultValues: { name: '' },
   * })
   *
   * type ProfileForm = TanStackForm<typeof profileOptions>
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
  appFormOptions: FormOptionsApi<TComponents>
  /**
   * Defines a reusable field group whose fields expose the field components
   * registered with `createFormHook`.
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
   * const contactFields = defineAppFieldGroup(({ strict }) => ({
   *   name: strict<string>(),
   *   email: strict<string>(),
   * }))
   *
   * function ContactFields({
   *   fields,
   * }: {
   *   fields: typeof contactFields.fields
   * }) {
   *   return (
   *     <fields.Field name="name">
   *       {(field) => <field.TextField label="Name" />}
   *     </fields.Field>
   *   )
   * }
   * ```
   */
  defineAppFieldGroup: DefineFieldGroupFn<TComponents['fieldComponents']>
  /**
   * Creates a Preact form API extended with the field and form components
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
   *     <form.AppForm>
   *       <form.Field name="name">
   *         {(field) => <field.TextField label="Name" />}
   *       </form.Field>
   *     </form.AppForm>
   *   )
   * }
   * ```
   */
  useAppForm: UseAppFormHook<TComponents>
  /**
   * Reads the current App Form API from the nearest `form.AppForm` provider.
   *
   * Use this hook inside form components registered with `createFormHook`. It
   * throws when called outside a `form.AppForm` subtree.
   *
   * @example
   * ```tsx
   * function SubmitButton({ label }: { label: string }) {
   *   const form = useFormContext()
   *
   *   return (
   *     <form.Subscribe selector={(state) => state.isSubmitting}>
   *       {(isSubmitting) => (
   *         <button type="submit" disabled={isSubmitting}>
   *           {label}
   *         </button>
   *       )}
   *     </form.Subscribe>
   *   )
   * }
   * ```
   */
  useFormContext: () => PreactAppFormApi<FormApi<any, any, any>, TComponents>
}
