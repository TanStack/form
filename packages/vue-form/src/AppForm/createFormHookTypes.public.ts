import type {
  AnyVueFormComponentMap,
  VueFormComponentMap,
} from './componentMap.public'
import type { VueAppFormApi } from './VueAppFormApi.public'
import type { DefineFieldGroupFn } from '../FieldGroup/withFields.public'
import type { Component } from 'vue'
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
  TFormComponents extends Record<string, Component>,
  TFieldComponents extends Record<string, Component>,
> extends VueFormComponentMap<TFormComponents, TFieldComponents> {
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

export type UseAppFormHook<TComponents extends AnyVueFormComponentMap> = <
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
) => VueAppFormApi<
  FormApi<
    TFormData,
    GetFormErrorTypes<TValidators, TSubmitReturn>,
    TSubmitMeta
  >,
  TComponents
>

export interface AppFormHookResult<TComponents extends AnyVueFormComponentMap> {
  appFormOptions: FormOptionsApi<TComponents>
  defineAppFieldGroup: DefineFieldGroupFn<TComponents['fieldComponents']>
  useAppForm: UseAppFormHook<TComponents>
  useFormContext: () => VueAppFormApi<FormApi<any, any, any>, TComponents>
}
