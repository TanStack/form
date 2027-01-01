import { watchesField } from '../../FieldApi/linked-fields.lib'
import { resolveDebounceMs, selectTriggers } from '../selection.lib'
import { runPipeline } from '../runPipeline.lib'
import { createListenerContext } from './listenerContext.lib'
import type { ListenerInput } from './listenerContext.lib'
import type {
  AnyListenerInstance,
  ListenerDefinition,
} from './ListenerInstance.lib'
import type { PipelineEntry } from '../state.lib'

export function runListenerPipeline({
  pipeline,
  context,
  watchedFieldName,
}: {
  pipeline: ReadonlyArray<AnyListenerInstance>
  context: ListenerInput
  watchedFieldName?: string
}): void {
  const createPredicateContext = () => ({
    ...createListenerContext(context),
    scope: context.scope,
  })
  const entries: Array<PipelineEntry<AnyListenerInstance>> = []
  const disabled: Array<AnyListenerInstance> = []
  for (const listenerInstance of pipeline) {
    if (listenerInstance.disposed) continue
    if (
      watchedFieldName !== undefined &&
      !watchesField(listenerInstance.definition.watchFields, watchedFieldName)
    ) {
      continue
    }

    const entry: PipelineEntry<AnyListenerInstance> = {
      instance: listenerInstance,
    }
    try {
      const listener = listenerInstance.definition as ListenerDefinition
      const selection = selectTriggers<string, any>(
        listener.triggers,
        context.event,
        createPredicateContext,
      )
      if (selection === 'skip') continue
      if (selection === 'cancel') {
        disabled.push(listenerInstance)
        continue
      }

      entry.debounceMs = resolveDebounceMs<any>(
        listener,
        context.event,
        createPredicateContext,
      )
    } catch (error) {
      entry.preparationFailure = { error }
    }
    entries.push(entry)
  }

  try {
    for (const listenerInstance of disabled) listenerInstance.resetRuntime()
    const run = runPipeline({
      entries,
      input: {
        createContext: (signal) => ({
          ...createListenerContext(context),
          signal,
        }),
      },
    })
    void run.pending?.catch((error: unknown) => {
      console.error('Listener threw an error:', error)
    })
  } catch (error) {
    console.error('Listener threw an error:', error)
  }
}
