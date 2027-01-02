import type { ValidationIssue } from '../../validation/results/results.public'
import type {
  NonSubmitEventContext,
  SubmitEventContext,
} from '../eventContext.lib'
import type { ClientSideEvents, PreprocessEvents } from '../events.public'
import type { ScopedErrorTypes } from '../../validation/state.public'
import type { FormApi } from '../../FormApi/FormApi.public'
import type { FieldReader } from '../../FieldApi/FieldApi.public'
import type { Listener } from './listeners.public'

export type FormListenerTriggers = ClientSideEvents | PreprocessEvents | 'reset'

interface BaseFormListenerContext<
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  TSubmitMeta,
> {
  formApi: FormApi<TFormData, TFormError, TSubmitMeta>
  /** The form's values when the callback begins executing. */
  value: TFormData
  fieldApi?: FieldReader<
    unknown,
    ValidationIssue,
    FormApi<TFormData, TFormError, TSubmitMeta>
  >
  /**
   * Aborted when this invocation is canceled or replaced by a newer one.
   *
   * Use this signal for cooperative early exit. Return asynchronous work's
   * promise to keep it attached to this invocation's lifetime.
   */
  signal: AbortSignal
}

interface FormListenerSubmitContext<
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  TSubmitMeta,
>
  extends
    BaseFormListenerContext<TFormData, TFormError, TSubmitMeta>,
    SubmitEventContext<TSubmitMeta> {}

interface FormListenerNonSubmitContext<
  in out TFormData,
  in out TFormError extends ScopedErrorTypes,
  TSubmitMeta,
  TEvent extends FormListenerTriggers,
>
  extends
    BaseFormListenerContext<TFormData, TFormError, TSubmitMeta>,
    NonSubmitEventContext<TEvent> {}

type FormListenerEventContext<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta,
  TEvent extends FormListenerTriggers,
> = TEvent extends 'submit'
  ? FormListenerSubmitContext<TFormData, TFormError, TSubmitMeta>
  : FormListenerNonSubmitContext<TFormData, TFormError, TSubmitMeta, TEvent>

export type FormListenerContext<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta,
> = FormListenerEventContext<
  TFormData,
  TFormError,
  TSubmitMeta,
  FormListenerTriggers
>

export type FormListenerFn<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta,
> = (context: FormListenerContext<TFormData, TFormError, TSubmitMeta>) => void

export type AnyFormListener = FormListener<any, any, any>

export interface FormListener<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta,
> extends Listener<
  FormListenerTriggers,
  TFormData,
  TFormData,
  TSubmitMeta,
  'form'
> {
  run: FormListenerFn<TFormData, TFormError, TSubmitMeta>
}

export type FormListeners<
  TFormData,
  TFormError extends ScopedErrorTypes,
  TSubmitMeta,
> = Array<FormListener<TFormData, TFormError, TSubmitMeta>>
