import { batch, createAtom } from '@tanstack/store'
import {
  WatchUpdate,
  attachFieldWatches,
  removeFieldWatches,
} from '../FieldApi/linkedFields.lib'
import { withFieldEvents } from '../FieldApi/fieldEventPlan.lib'
import { GroupFieldMethods } from '../FormApi/groupFieldMethods.lib'
import { runListenerPipeline } from '../pipeline/listeners/listeners.lib'
import { ListenerInstance } from '../pipeline/listeners/ListenerInstance.lib'
import { ValidatorInstance } from '../pipeline/validation/ValidatorInstance.lib'
import { ValidationRunTracker } from '../pipeline/runTracker.lib'
import { concatenateFieldNames, getBy } from '../utils.lib'
import { resolveDefaultOptions } from '../defaultOptions.lib'
import { startGroupValidation } from '../pipeline/validation/ownerValidation.lib'
import { transformFieldOptionsFieldNames } from '../FieldApi/fieldOptions.lib'
import {
  OnSubmitErrorSource,
  removeSourceErrors,
} from '../validation/errorStorage.lib'
import {
  applyRoutedValidationResult,
  pruneErrorTargets,
} from '../validation/routedErrors.lib'
import { setFormGroup } from '../FieldApi/fieldTree.lib'
import { createGroupSubmissionHandler } from '../submissionHandler.lib'
import { resetFormGroup } from './formGroupReset.lib'
import {
  createFormGroupStateAtom,
  getFormGroupStateOverrides,
} from './formGroupState.lib'
import type { FieldTriggers } from '../FieldApi/linkedFields.lib'
import type { FieldListenerTriggers } from '../pipeline/listeners/listeners.public'
import type { ListenerInstances } from '../pipeline/listeners/ListenerInstance.lib'
import type {
  FormValidationResult,
  FormattedValidationError,
} from '../validation/results/results.public'
import type { ValidationErrorSource } from '../validation/errorStorage.lib'
import type { ClientValidationRun } from '../pipeline/validation/clientValidation.lib'
import type { GroupValidationOptions } from '../pipeline/validation/ownerValidation.lib'
import type {
  AnyFieldApiOptions,
  AnyInternalFieldApi,
} from '../FieldApi/FieldApi.lib'
import type { DeepKeys, DeepValue } from '../deep-keys.public'
import type {
  ClientValidationTrigger,
  FormGroupValidators,
} from '../pipeline/validation/validation.public'
import type {
  ScopedErrorTypes,
  ToFormGroupErrorTypes,
} from '../validation/state.public'
import type {
  FormGroupApi,
  FormGroupApiState,
  FormGroupOptions,
} from './FormGroupApi.public'
import type { FormApi, FormResetOptions } from '../FormApi/FormApi.public'
import type { InternalFormApi } from '../FormApi/FormApi.lib'
import type { ValidatorInstances } from '../pipeline/validation/ValidatorInstance.lib'
import type { ReadonlyAtom } from '@tanstack/store'
import type { FormStateOverrides } from '../FormApi/formState.lib'
import type { PipelineResult } from '../pipeline/state.lib'
import type { ValidatorEvents } from '../pipeline/events.public'
import type { FormGroupSubmissionHandler } from '../submissionHandler.lib'
import type { SubmissionAttempt } from '../submissionAttempt.lib'

export type AnyInternalFormGroupApi = InternalFormGroupApi<
  any,
  any,
  any,
  any,
  any,
  any,
  any
>
export type InternalGroupValidatorInstance = ValidatorInstance<'group'>

export class InternalFormGroupApi<
  TFormData,
  TGroupName extends DeepKeys<TFormData>,
  TGroupValue extends DeepValue<TFormData, TGroupName>,
  const TGroupValidators extends FormGroupValidators<
    TFormData,
    TGroupValue,
    NoInfer<TSubmitMeta>
  >,
  TFormError extends ScopedErrorTypes,
  TSubmitReturn,
  TSubmitMeta = undefined,
>
  extends GroupFieldMethods<TGroupValue>
  implements
    FormGroupApi<
      TGroupValue,
      ToFormGroupErrorTypes<TGroupValidators, TSubmitReturn>,
      FormApi<TFormData, TFormError, TSubmitMeta>
    >
{
  get _scope(): 'group' {
    return 'group'
  }

  readonly form: FormApi<TFormData, TFormError, TSubmitMeta> &
    InternalFormApi<any, TSubmitMeta>
  /** The trie node occupied by this form group. */
  _groupField: AnyInternalFieldApi
  _options: FormGroupOptions<
    TFormData,
    TGroupName,
    TGroupValue,
    TGroupValidators,
    TFormError,
    TSubmitReturn,
    TSubmitMeta
  >
  /** Each listener and validator keeps its runtime instance by array index. */
  _listenerInstances: ListenerInstances<'group'> = null
  _validatorInstances: ValidatorInstances<'group'> = null
  store: ReadonlyAtom<
    FormGroupApiState<
      TGroupValue,
      ToFormGroupErrorTypes<TGroupValidators, TSubmitReturn>
    >
  >
  readonly _onSubmitSource = new OnSubmitErrorSource()

  get _isSubmitting() {
    return this._submissionHandler.atoms.isSubmitting
  }
  get _isSubmitted() {
    return this._submissionHandler.atoms.isSubmitted
  }
  get _isSubmitSuccessful() {
    return this._submissionHandler.atoms.isSubmitSuccessful
  }
  get _submissionAttempts() {
    return this._submissionHandler.atoms.submissionAttempts
  }
  private readonly _validationRuns = new ValidationRunTracker()
  private readonly _submissionHandler: FormGroupSubmissionHandler<TGroupValue>

  _resetSubmissionsAndListeners(opts?: FormResetOptions): void {
    this._listenerInstances?.forEach((instance) => instance.resetRuntime())
    this._submissionHandler.reset(opts)
    pruneErrorTargets(removeSourceErrors(this._onSubmitSource))
  }
  /** Invalidates group state when reset or remount replaces its trie node. */
  _groupFieldVersion = createAtom(0)

  get state() {
    return this.store.get()
  }

  get name(): TGroupName {
    return this._groupField.name as TGroupName
  }

  get value(): TGroupValue {
    return this.state.values
  }

  get defaultValues(): TGroupValue {
    return getBy(this.form.defaultValues, this.name)
  }

  constructor(
    options: FormGroupOptions<
      TFormData,
      TGroupName,
      TGroupValue,
      TGroupValidators,
      TFormError,
      TSubmitReturn,
      TSubmitMeta
    >,
  ) {
    super()
    this.form = options.form as never
    const resolvedOptions = resolveDefaultOptions(
      options,
      this.form._defaultOptions?.formGroups,
    )

    this._options = resolvedOptions
    this._submissionHandler = createGroupSubmissionHandler(this)
    this._groupField = this.form._getOrCreateFieldApi(
      { name: resolvedOptions.name },
      'internal',
    )
    setFormGroup(this._groupField, this)
    this._updateInstances()

    this.store = createFormGroupStateAtom(this)
  }

  /** Attaches this group to the field at the given path. */
  _attachToField(name: string): void {
    const groupField = this.form._getOrCreateFieldApi({ name }, 'internal')

    if (groupField !== this._groupField) {
      this._groupField._cancelValidation()
      this._groupField = groupField
      this._groupFieldVersion.set((version) => version + 1)
    }

    if (groupField._formGroup !== this) {
      setFormGroup(groupField, this)
      attachFieldWatches(this._groupField)
    }
    if (this._submissionAttempts.get() > 0) {
      groupField._setMeta((meta) =>
        meta.isTouched ? meta : { ...meta, isTouched: true },
      )
    }
  }

  /** Cancels this group's validation runs. */
  _cancelOwnedValidation(): void {
    this._validationRuns.cancelAll()
  }

  update = (
    options: FormGroupOptions<
      TFormData,
      TGroupName,
      TGroupValue,
      TGroupValidators,
      TFormError,
      TSubmitReturn,
      TSubmitMeta
    >,
  ) => {
    batch(() => {
      const previousOptions = this._options
      this._options = resolveDefaultOptions(
        options,
        this.form._defaultOptions?.formGroups,
      )
      this._updateInstances(previousOptions)
    })
  }

  _updateInstances(
    previousOptions?: Pick<
      FormGroupOptions<
        TFormData,
        TGroupName,
        TGroupValue,
        TGroupValidators,
        TFormError,
        TSubmitReturn,
        TSubmitMeta
      >,
      'validators' | 'listeners'
    >,
  ): void {
    if (
      (this._options.validators?.length ?? 0) <
      (this._validatorInstances?.length ?? 0)
    ) {
      this._groupField._cancelValidation()
    }
    const watches = new WatchUpdate(this._groupField)
    this._listenerInstances = ListenerInstance.update({
      owner: this,
      watches,
      scope: 'group',
      definitions: this._options.listeners,
      previousDefinitions: previousOptions?.listeners,
      instances: this._listenerInstances,
    })
    this._validatorInstances = ValidatorInstance.update({
      watches,
      definitions: this._options.validators,
      previousDefinitions:
        previousOptions && (previousOptions.validators ?? null),
      instances: this._validatorInstances,
      owner: this,
      scope: 'group',
      onBeforeDispose: (validatorInstance) =>
        this._removeValidatorInstance(validatorInstance),
    })
    watches.finish()
  }

  mount = (): void => {
    this._attachToField(this.name)
    if (this._listenerInstances) {
      withFieldEvents(this.form, () => this._notifyListener('mount'))
    }
    this._runGroupValidation('mount', { catchErrors: true })
  }

  _notifyListener(
    event: FieldListenerTriggers,
    fieldApi?: AnyInternalFieldApi,
    submitMeta?: unknown,
    triggers?: FieldTriggers,
  ) {
    if (!this._listenerInstances) return
    runListenerPipeline({
      pipeline: this._listenerInstances,
      context: {
        scope: 'group',
        formApi: this.form,
        groupApi: this,
        event,
        fieldApi,
        submitMeta,
      },
      triggers,
    })
  }

  _getScopedFormStateOverrides(): FormStateOverrides {
    return getFormGroupStateOverrides(this)
  }

  _resolveFieldName(fieldName: string): string {
    return concatenateFieldNames(this.name, fieldName)
  }

  _getFormFieldOptions<TOptions extends AnyFieldApiOptions>(
    options: TOptions,
    mergeOptions: (props: TOptions, overrides: Partial<TOptions>) => TOptions,
  ): AnyFieldApiOptions {
    return transformFieldOptionsFieldNames(
      options,
      (fieldName) => this._resolveFieldName(fieldName),
      mergeOptions,
    )
  }

  _removeValidatorInstance(
    validatorInstance: InternalGroupValidatorInstance,
  ): void {
    pruneErrorTargets(removeSourceErrors(validatorInstance))
  }

  _processValidationResult(
    result: PipelineResult<InternalGroupValidatorInstance>,
    sourceEvent: ValidatorEvents,
  ): void {
    this._applyValidationResult({
      source: result.instance,
      result: result.value.result,
      sourceEvent,
    })
  }

  _applyValidationResult({
    source,
    result,
    sourceEvent,
    submission,
  }: {
    source: ValidationErrorSource
    result: FormValidationResult<TGroupValue>
    sourceEvent: ValidatorEvents
    submission?: SubmissionAttempt
  }): void {
    applyRoutedValidationResult({
      routingRoot: this._groupField,
      value: this.value,
      source,
      result,
      sourceEvent,
      submission,
    })
  }

  _runGroupValidation(
    event: ClientValidationTrigger | 'mount',
    opts: GroupValidationOptions,
  ): ClientValidationRun<InternalGroupValidatorInstance> | undefined {
    return startGroupValidation(this, this._validationRuns, event, opts)
  }

  _clearRoutedErrors(): void {
    batch(() => {
      for (const source of this._validatorInstances ?? [])
        pruneErrorTargets(removeSourceErrors(source))
    })
  }

  validate = async (
    signal: ClientValidationTrigger,
    opts?: { fieldApi?: AnyInternalFieldApi },
  ): Promise<Array<FormattedValidationError<TGroupValue>>> => {
    const run = this._runGroupValidation(signal, {
      ...opts,
      catchErrors: false,
    })
    await run?.pending
    return run?.collector.getErrors<TGroupValue>() ?? []
  }

  handleSubmit = (
    submitMeta?: TSubmitMeta,
  ): Promise<Array<FormattedValidationError<TGroupValue>>> => {
    return this._submissionHandler.handleSubmit(submitMeta)
  }

  reset = (values?: TGroupValue, opts?: FormResetOptions) => {
    resetFormGroup(this, values, opts)
  }

  _cleanup() {
    batch(() => {
      this._resetSubmissionsAndListeners()
      this._groupField._cancelValidation()
      this._clearRoutedErrors()
      this._validatorInstances?.forEach((instance) => {
        instance.resetRuntime()
      })
      if (this._listenerInstances) {
        withFieldEvents(this.form, () => this._notifyListener('unmount'))
      }
      removeFieldWatches(this._groupField)
      setFormGroup(this._groupField, null)
    })
  }
}
