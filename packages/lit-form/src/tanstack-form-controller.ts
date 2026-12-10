import { nothing } from 'lit'
import { AsyncDirective } from 'lit/async-directive.js'
import { PartType, directive } from 'lit/directive.js'
import { TanStackStoreSelector, shallow } from '@tanstack/lit-store'
import {
  InternalFormApi,
  InternalFormGroupApi,
} from '@tanstack/form-core/internals'
import type {
  DeepKeys,
  DeepKeysWhereValueIncludes,
  DeepValue,
  ExtractSubfieldError,
  FieldApi,
  FieldApiOptions,
  FieldValidators,
  FormApi,
  FormGroupApi,
  FormGroupOptions,
  FormGroupState,
  FormGroupValidators,
  FormOptions,
  FormState,
  GetFormErrorTypes,
  ScopedErrorTypes,
  ToFieldError,
  ToFormGroupErrorTypes,
} from '@tanstack/form-core'
import type {
  AnyFieldApiOptions,
  AnyInternalFieldApi,
  AnyInternalFormApi,
  InternalBaseFieldMeta,
} from '@tanstack/form-core/internals'
import type { ReactiveController, ReactiveControllerHost } from 'lit'
import type { Part, PartInfo } from 'lit/directive.js'

type SelectionSource<TValue> = {
  get: () => TValue
  subscribe: (listener: (value: TValue) => void) => {
    unsubscribe: () => void
  }
}

type RenderCallback<TValue> = (value: TValue) => unknown

type LitFieldOptions<
  TFieldData,
  TFieldName,
  TFieldValue,
  TFieldValidators extends FieldValidators<
    TFieldData,
    TFieldName,
    TFieldValue,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
  TInheritedFieldError,
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> = FieldApiOptions<
  TFieldData,
  TFieldName,
  TFieldValue,
  TFieldValidators,
  TInheritedFieldError,
  TFormData,
  TFormError,
  NoInfer<TSubmitMeta>
>

type LitFieldRenderApi<
  TFieldData,
  TFieldName,
  TFieldValue,
  TFieldValidators extends FieldValidators<
    TFieldData,
    TFieldName,
    TFieldValue,
    TFormData,
    NoInfer<TSubmitMeta>
  >,
  TInheritedFieldError,
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> = FieldApi<
  TFieldValue,
  ToFieldError<NoInfer<TFieldValidators>, TInheritedFieldError>,
  FormApi<TFormData, TFormError, TSubmitMeta>
>

export interface LitFieldMethods<
  TFieldData,
  TInheritedFieldError,
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> {
  field<
    const TFieldName extends DeepKeys<TFieldData>,
    const TFieldValidators extends FieldValidators<
      TFieldData,
      TFieldName,
      DeepValue<TFieldData, TFieldName>,
      TFormData,
      NoInfer<TSubmitMeta>
    >,
  >(
    options: LitFieldOptions<
      TFieldData,
      TFieldName,
      DeepValue<TFieldData, TFieldName>,
      TFieldValidators,
      TInheritedFieldError,
      TFormData,
      TFormError,
      NoInfer<TSubmitMeta>
    >,
    render: RenderCallback<
      LitFieldRenderApi<
        TFieldData,
        TFieldName,
        DeepValue<TFieldData, TFieldName>,
        TFieldValidators,
        TInheritedFieldError,
        TFormData,
        TFormError,
        TSubmitMeta
      >
    >,
  ): unknown

  arrayField<
    const TFieldName extends DeepKeysWhereValueIncludes<TFieldData, Array<any>>,
    const TFieldValidators extends FieldValidators<
      TFieldData,
      TFieldName,
      DeepValue<TFieldData, TFieldName>,
      TFormData,
      NoInfer<TSubmitMeta>
    >,
  >(
    options: LitFieldOptions<
      TFieldData,
      TFieldName,
      DeepValue<TFieldData, TFieldName>,
      TFieldValidators,
      TInheritedFieldError,
      TFormData,
      TFormError,
      NoInfer<TSubmitMeta>
    >,
    render: RenderCallback<
      LitFieldRenderApi<
        TFieldData,
        TFieldName,
        DeepValue<TFieldData, TFieldName>,
        TFieldValidators,
        TInheritedFieldError,
        TFormData,
        TFormError,
        TSubmitMeta
      >
    >,
  ): unknown
}

export interface LitSubscribeMethod<TState> {
  subscribe<const TSelected>(
    selector: (state: TState) => TSelected,
    render: RenderCallback<NoInfer<TSelected>>,
    when?: (selected: NoInfer<TSelected>) => boolean,
  ): unknown
}

export type LitFormGroupApi<
  TFormData,
  _TGroupName,
  TGroupValue,
  TGroupError extends ScopedErrorTypes,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta = undefined,
> = FormGroupApi<
  TGroupValue,
  TGroupError,
  FormApi<TFormData, TFormError, TSubmitMeta>
> &
  LitFieldMethods<
    TGroupValue,
    ExtractSubfieldError<TGroupError> | ExtractSubfieldError<TFormError>,
    TFormData,
    TFormError,
    TSubmitMeta
  > &
  LitSubscribeMethod<FormGroupState<TGroupValue, TGroupError>>

/**
 * Owns a form for a Lit reactive-controller host and provides Lit-specific
 * field, form-group, and subscription render helpers.
 *
 * `defaultValues` establish the initial state and inferred form value type.
 * The form mounts when its host connects and is cleaned up when the host
 * disconnects. Call `update(...)` to apply later options without replacing the
 * form instance, and access the framework-agnostic form API through `api`.
 *
 * @example
 * ```ts
 * class ProfileForm extends LitElement {
 *   private form = new TanStackFormController(this, {
 *     defaultValues: { name: '' },
 *     onSubmit: ({ value }) => saveProfile(value),
 *   })
 *
 *   render() {
 *     return html`<form
 *       @submit=${(event: SubmitEvent) => {
 *         event.preventDefault()
 *         void this.form.api.handleSubmit()
 *       }}
 *     ></form>`
 *   }
 * }
 * ```
 *
 * @typeParam TFormData - Library-managed. Do not specify explicitly.
 * @typeParam TFormValidators - Library-managed. Do not specify explicitly.
 * @typeParam TSubmitReturn - Library-managed. Do not specify explicitly.
 */
export class TanStackFormController<
  TFormData,
  const TValidatorConfig extends unknown[],
  TValidators,
  TSubmitReturn,
  TFormError extends ScopedErrorTypes = GetFormErrorTypes<
    TValidators,
    TSubmitReturn
  >,
  TSubmitMeta = undefined,
>
  implements
    ReactiveController,
    LitFieldMethods<
      TFormData,
      ExtractSubfieldError<TFormError>,
      TFormData,
      TFormError,
      TSubmitMeta
    >,
    LitSubscribeMethod<FormState<TFormData, TFormError>>
{
  readonly #form: InternalFormApi<TFormData>
  #unmount?: () => void

  get api(): FormApi<TFormData, TFormError, TSubmitMeta> {
    return this.#form as never
  }

  /**
   * @param host - The Lit host that owns the controller and form lifecycle.
   * @param options - The initial form options. `defaultValues` drive form value
   * inference.
   */
  constructor(
    host: ReactiveControllerHost,
    options: FormOptions<
      TFormData,
      TValidatorConfig,
      TValidators,
      TSubmitReturn,
      unknown,
      TSubmitMeta
    >,
  ) {
    this.#form = new InternalFormApi(options)
    new TanStackStoreSelector(host, () => this.#form._atoms.resetVersion)
    host.addController(this)
  }

  hostConnected() {
    this.#disconnect()
    this.#unmount = this.#form.mount()
  }

  hostDisconnected() {
    this.#disconnect()
  }

  #disconnect() {
    this.#unmount?.()
    this.#unmount = undefined
  }

  /** Updates reactive form options without replacing the form instance. */
  // TODO this expects users to rebuild all options everytime. We should limit this
  // to defaultValues or something.
  update(
    options: FormOptions<
      TFormData,
      TValidatorConfig,
      TValidators,
      TSubmitReturn,
      unknown,
      TSubmitMeta
    >,
  ) {
    this.#form._update(options)
  }

  field<
    const TFieldName extends DeepKeys<TFormData>,
    const TFieldValidators extends FieldValidators<
      TFormData,
      TFieldName,
      DeepValue<TFormData, TFieldName>,
      TFormData,
      NoInfer<TSubmitMeta>
    >,
  >(
    options: LitFieldOptions<
      TFormData,
      TFieldName,
      DeepValue<TFormData, TFieldName>,
      TFieldValidators,
      ExtractSubfieldError<TFormError>,
      TFormData,
      TFormError,
      NoInfer<TSubmitMeta>
    >,
    render: RenderCallback<
      LitFieldRenderApi<
        TFormData,
        TFieldName,
        DeepValue<TFormData, TFieldName>,
        TFieldValidators,
        ExtractSubfieldError<TFormError>,
        TFormData,
        TFormError,
        TSubmitMeta
      >
    >,
  ): unknown {
    return fieldDirective(
      this.#form,
      options as unknown as AnyFieldApiOptions,
      render,
      false,
    )
  }

  arrayField<
    const TFieldName extends DeepKeysWhereValueIncludes<TFormData, Array<any>>,
    const TFieldValidators extends FieldValidators<
      TFormData,
      TFieldName,
      DeepValue<TFormData, TFieldName>,
      TFormData,
      NoInfer<TSubmitMeta>
    >,
  >(
    options: LitFieldOptions<
      TFormData,
      TFieldName,
      DeepValue<TFormData, TFieldName>,
      TFieldValidators,
      ExtractSubfieldError<TFormError>,
      TFormData,
      TFormError,
      NoInfer<TSubmitMeta>
    >,
    render: RenderCallback<
      LitFieldRenderApi<
        TFormData,
        TFieldName,
        DeepValue<TFormData, TFieldName>,
        TFieldValidators,
        ExtractSubfieldError<TFormError>,
        TFormData,
        TFormError,
        TSubmitMeta
      >
    >,
  ): unknown {
    return fieldDirective(
      this.#form,
      options as unknown as AnyFieldApiOptions,
      render,
      true,
    )
  }

  subscribe<const TSelected>(
    selector: (state: FormState<TFormData, TFormError>) => TSelected,
    render: RenderCallback<NoInfer<TSelected>>,
    when?: (selected: NoInfer<TSelected>) => boolean,
  ): unknown {
    return subscribeDirective(this.#form.atom, selector, render, when)
  }

  formGroup<
    const TGroupName extends DeepKeys<TFormData>,
    TGroupValue extends DeepValue<TFormData, TGroupName>,
    const TGroupValidators extends FormGroupValidators<
      TGroupValue,
      NoInfer<TSubmitMeta>
    >,
    TGroupSubmitReturn = void,
  >(
    options: Omit<
      FormGroupOptions<
        TFormData,
        TGroupName,
        TGroupValue,
        TGroupValidators,
        TFormError,
        TGroupSubmitReturn,
        TSubmitMeta
      >,
      'form'
    >,
    render: RenderCallback<
      LitFormGroupApi<
        TFormData,
        TGroupName,
        TGroupValue,
        ToFormGroupErrorTypes<TGroupValidators, NoInfer<TGroupSubmitReturn>>,
        TFormError,
        TSubmitMeta
      >
    >,
  ): unknown {
    return formGroupDirective(this.#form, options, render)
  }
}

type AnyRender = (value: any) => unknown

class FieldDirective extends AsyncDirective {
  #form?: AnyInternalFormApi
  #options?: AnyFieldApiOptions
  #renderCallback?: AnyRender
  #isArrayField = false
  #field?: AnyInternalFieldApi
  #unregister?: () => void
  #unsubscribe?: () => void
  #selection?: readonly [any, any]

  constructor(partInfo: PartInfo) {
    super(partInfo)
    if (partInfo.type !== PartType.CHILD) {
      throw new Error('The `field` directive must be used in a child part')
    }
  }

  update(
    _part: Part,
    [form, options, renderCallback, isArrayField]: Parameters<this['render']>,
  ) {
    this.#form = form
    this.#options = options
    this.#renderCallback = renderCallback
    this.#isArrayField = isArrayField
    if (this.isConnected) this.#connect()
    return this.#renderValue()
  }

  render(
    form: AnyInternalFormApi,
    options: AnyFieldApiOptions,
    renderCallback: AnyRender,
    isArrayField: boolean,
  ) {
    void form
    void options
    void renderCallback
    void isArrayField
    return nothing
  }

  #connect() {
    if (!this.#form || !this.#options || !this.#renderCallback) return

    const field = this.#form._getOrCreateFieldApi(this.#options)
    if (field !== this.#field) {
      this.#disconnect()
      this.#field = field
    } else {
      const { name: _name, ...fieldOptions } = this.#options
      field._update(fieldOptions)
    }

    if (!this.#unregister) {
      this.#unregister = field._register()
      this.#selection = this.#select(field)
    }
    if (!this.#unsubscribe) {
      this.#unsubscribe = field.atom.subscribe(() => {
        const next = this.#select(field)
        if (
          this.#selection?.[0] === next[0] &&
          this.#selection?.[1] === next[1]
        ) {
          return
        }
        this.#selection = next
        this.setValue(this.#renderValue())
      }).unsubscribe
    }
  }

  #select(field: AnyInternalFieldApi): readonly [any, any] {
    if (this.#isArrayField) {
      return [
        field.value.length,
        (field.meta as InternalBaseFieldMeta)._arrayVersion,
      ]
    }
    return [field.value, field.meta]
  }

  #renderValue() {
    return this.#field && this.#renderCallback
      ? this.#renderCallback(this.#field)
      : nothing
  }

  #disconnect() {
    this.#unsubscribe?.()
    this.#unsubscribe = undefined
    this.#unregister?.()
    this.#unregister = undefined
    this.#selection = undefined
  }

  protected disconnected() {
    super.disconnected()
    this.#disconnect()
  }

  protected reconnected() {
    super.reconnected()
    this.#connect()
    this.setValue(this.#renderValue())
  }
}

class SubscribeDirective extends AsyncDirective {
  #source?: SelectionSource<any>
  #selector?: (state: any) => any
  #renderCallback?: AnyRender
  #when?: (selected: any) => boolean
  #selected?: any
  #hasSelected = false
  #unsubscribe?: () => void

  constructor(partInfo: PartInfo) {
    super(partInfo)
    if (partInfo.type !== PartType.CHILD) {
      throw new Error('The `subscribe` directive must be used in a child part')
    }
  }

  update(
    _part: Part,
    [source, selector, renderCallback, when]: Parameters<this['render']>,
  ) {
    const sourceChanged = source !== this.#source
    this.#source = source
    this.#selector = selector
    this.#renderCallback = renderCallback
    this.#when = when
    if (sourceChanged) this.#disconnect()
    if (this.isConnected) this.#connect()
    if (!sourceChanged) {
      this.#selected = selector(source.get())
      this.#hasSelected = true
    }
    return this.#renderValue()
  }

  render(
    source: SelectionSource<any>,
    selector: (state: any) => any,
    renderCallback: AnyRender,
    when?: (selected: any) => boolean,
  ) {
    void source
    void selector
    void renderCallback
    void when
    return nothing
  }

  #connect() {
    if (
      this.#unsubscribe ||
      !this.#source ||
      !this.#selector ||
      !this.#renderCallback
    ) {
      return
    }

    this.#selected = this.#selector(this.#source.get())
    this.#hasSelected = true
    this.#unsubscribe = this.#source.subscribe((state: any) => {
      const next = this.#selector!(state)
      if (this.#hasSelected && shallow(this.#selected, next)) return
      this.#selected = next
      this.#hasSelected = true
      this.setValue(this.#renderValue())
    }).unsubscribe
  }

  #renderValue() {
    if (!this.#hasSelected || !this.#renderCallback) return nothing
    if (this.#when && !this.#when(this.#selected)) return nothing
    return this.#renderCallback(this.#selected)
  }

  #disconnect() {
    this.#unsubscribe?.()
    this.#unsubscribe = undefined
    this.#hasSelected = false
    this.#selected = undefined
  }

  protected disconnected() {
    super.disconnected()
    this.#disconnect()
  }

  protected reconnected() {
    super.reconnected()
    this.#connect()
    this.setValue(this.#renderValue())
  }
}

type AnyInternalFormGroupApi = InternalFormGroupApi<
  any,
  any,
  any,
  any,
  any,
  any,
  any
> &
  LitFieldMethods<any, any, any, any, any> &
  LitSubscribeMethod<any>

class FormGroupDirective extends AsyncDirective {
  #form?: AnyInternalFormApi
  #options?: Omit<FormGroupOptions<any, any, any, any, any, any, any>, 'form'>
  #renderCallback?: AnyRender
  #group?: AnyInternalFormGroupApi
  #unsubscribe?: () => void
  #mounted = false

  constructor(partInfo: PartInfo) {
    super(partInfo)
    if (partInfo.type !== PartType.CHILD) {
      throw new Error('The `formGroup` directive must be used in a child part')
    }
  }

  update(
    _part: Part,
    [form, options, renderCallback]: Parameters<this['render']>,
  ) {
    this.#form = form
    this.#options = options
    this.#renderCallback = renderCallback
    if (this.isConnected) this.#connect()
    return this.#renderValue()
  }

  render(
    form: AnyInternalFormApi,
    options: Omit<FormGroupOptions<any, any, any, any, any, any, any>, 'form'>,
    renderCallback: AnyRender,
  ) {
    void form
    void options
    void renderCallback
    return nothing
  }

  #connect() {
    if (!this.#form || !this.#options || !this.#renderCallback) return

    if (
      !this.#group ||
      this.#group.form !== this.#form ||
      this.#group.name !== this.#options.name
    ) {
      this.#disconnect(true)
      this.#group = attachGroupMethods(
        new InternalFormGroupApi({
          ...this.#options,
          form: this.#form,
        } as never),
        this.#form,
      )
    } else {
      this.#group.update({ ...this.#options, form: this.#form } as never)
    }

    if (!this.#mounted) {
      this.#group.mount()
      this.#mounted = true
    }
    if (!this.#unsubscribe) {
      this.#unsubscribe = this.#group.atom.subscribe(() => {
        this.setValue(this.#renderValue())
      }).unsubscribe
    }
  }

  #renderValue() {
    return this.#group && this.#renderCallback
      ? this.#renderCallback(this.#group)
      : nothing
  }

  #disconnect(destroy = false) {
    this.#unsubscribe?.()
    this.#unsubscribe = undefined
    if (this.#mounted) this.#group?._cleanup()
    this.#mounted = false
    if (destroy) this.#group = undefined
  }

  protected disconnected() {
    super.disconnected()
    this.#disconnect()
  }

  protected reconnected() {
    super.reconnected()
    this.#connect()
    this.setValue(this.#renderValue())
  }
}

function attachGroupMethods(
  group: InternalFormGroupApi<any, any, any, any, any, any, any>,
  form: AnyInternalFormApi,
): AnyInternalFormGroupApi {
  const result = group as AnyInternalFormGroupApi
  result.field = (options, render) =>
    fieldDirective(
      form,
      group._getFormFieldOptions(options, (base, overrides) => ({
        ...base,
        ...overrides,
      })),
      render,
      false,
    )
  result.arrayField = (options, render) =>
    fieldDirective(
      form,
      group._getFormFieldOptions(options, (base, overrides) => ({
        ...base,
        ...overrides,
      })),
      render,
      true,
    )
  result.subscribe = (selector, render, when) =>
    subscribeDirective(group.atom, selector, render, when)
  return result
}

const fieldDirective = directive(FieldDirective)
const subscribeDirective = directive(SubscribeDirective)
const formGroupDirective = directive(FormGroupDirective)
