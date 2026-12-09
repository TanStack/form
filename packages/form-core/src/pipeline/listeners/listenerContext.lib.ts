import type { AnyInternalFieldApi } from '../../FieldApi/FieldApi.lib'
import type { AnyInternalFormApi } from '../../FormApi/FormApi.lib'
import type { FormListenerTriggers } from './formListeners.public'
import type {
  FieldListenerTriggers,
  ListenerPredicateContext,
} from './listeners.public'

export interface FormListenerContextInput {
  event: FormListenerTriggers
  submitMeta?: unknown
  triggerFieldApi?: AnyInternalFieldApi
  formApi: AnyInternalFormApi
}

export interface FieldListenerContextInput {
  event: FieldListenerTriggers
  submitMeta?: unknown
  fieldApi: AnyInternalFieldApi
  formApi: AnyInternalFormApi
}

type InputContext = FormListenerContextInput | FieldListenerContextInput

export type ListenerContext =
  | ReturnType<typeof createFormListenerContext>
  | ReturnType<typeof createFieldListenerContext>

function isFormContext(ctx: InputContext): ctx is FormListenerContextInput {
  return 'triggerFieldApi' in ctx
}

function getContextValue(context: InputContext) {
  return isFormContext(context)
    ? context.formApi.state.values
    : context.fieldApi.value
}

export function createListenerPredicateContext(
  context: InputContext,
): ListenerPredicateContext<any, any, unknown> {
  return {
    triggerFieldApi: (isFormContext(context)
      ? context.triggerFieldApi
      : context.fieldApi) as never,
    submitMeta: context.event === 'submit' ? context.submitMeta : undefined,
    formApi: context.formApi,
    value: getContextValue(context),
  }
}

export function createFormListenerContext(
  input: FormListenerContextInput,
  signal: AbortSignal,
) {
  return {
    event: input.event,
    submitMeta: input.submitMeta,
    formApi: input.formApi,
    triggerFieldApi: input.triggerFieldApi,
    value: input.formApi.state.values,
    signal,
  }
}

export function createFieldListenerContext(
  input: FieldListenerContextInput,
  signal: AbortSignal,
) {
  return {
    value: input.fieldApi.value,
    fieldApi: input.fieldApi,
    event: input.event,
    submitMeta: input.submitMeta,
    formApi: input.formApi,
    signal,
  }
}
