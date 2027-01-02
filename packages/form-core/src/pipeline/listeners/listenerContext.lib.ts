import { liveOrigin } from '../../FieldApi/linkedFields.lib'
import type { AnyInternalFieldApi } from '../../FieldApi/FieldApi.lib'
import type { AnyInternalFormApi } from '../../FormApi/FormApi.lib'
import type { AnyInternalFormGroupApi } from '../../FormGroupApi/FormGroupApi.lib'
import type { FieldListenerTriggers } from './listeners.public'

interface ListenerInputBase {
  event: FieldListenerTriggers
  submitMeta?: unknown
  formApi: AnyInternalFormApi
}

interface FieldListenerInput extends ListenerInputBase {
  scope: 'field'
  fieldApi: AnyInternalFieldApi
}

interface FormListenerInput extends ListenerInputBase {
  scope: 'form'
  fieldApi?: AnyInternalFieldApi
}

interface GroupListenerInput extends ListenerInputBase {
  scope: 'group'
  groupApi: AnyInternalFormGroupApi
  fieldApi?: AnyInternalFieldApi
}

export type ListenerInput =
  FieldListenerInput | FormListenerInput | GroupListenerInput

export function createListenerContext(input: ListenerInput) {
  const { fieldApi, event, formApi, submitMeta: meta } = input
  const context = {
    fieldApi: input.scope === 'field' ? fieldApi : liveOrigin(fieldApi),
    event,
    formApi,
    meta,
  }
  switch (input.scope) {
    case 'form':
      return { ...context, value: formApi.state.values }
    case 'field':
      return { ...context, value: input.fieldApi.value }
    case 'group':
      return {
        ...context,
        groupApi: input.groupApi,
        value: input.groupApi.value,
      }
  }
}

export type ListenerContext = ReturnType<typeof createListenerContext> & {
  signal: AbortSignal
}
