import { resolveDebounceMs, selectTriggers } from '../selection.lib'
import { runPipeline } from '../runPipeline.lib'
import { createListenerContext } from './listenerContext.lib'
import type { FieldTriggers } from '../../FieldApi/linkedFields.lib'
import type { ListenerInput } from './listenerContext.lib'
import type {
  AnyListenerInstance,
  ListenerDefinition,
} from './ListenerInstance.lib'
import type { PipelineEntry } from '../state.lib'

export function runListenerPipeline({
  pipeline,
  context,
  triggers,
}: {
  pipeline: ReadonlyArray<AnyListenerInstance>
  context: ListenerInput
  triggers?: FieldTriggers
}): void {
  const entries: Array<PipelineEntry<AnyListenerInstance>> = []
  const disabled: Array<AnyListenerInstance> = []
  for (const listenerInstance of pipeline) {
    if (listenerInstance.disposed) continue
    const origin =
      triggers &&
      (triggers.matches?.get(listenerInstance) ?? triggers.sourceField)
    if (triggers && !origin) continue
    const input =
      origin && context.scope === 'group'
        ? { ...context, fieldApi: origin }
        : context
    const createPredicateContext = () => ({
      ...createListenerContext(input),
      scope: input.scope,
    })
    const entry: PipelineEntry<AnyListenerInstance> = {
      instance: listenerInstance,
    }
    if (input !== context) {
      entry.input = {
        createContext: (signal) => ({
          ...createListenerContext(input),
          signal,
        }),
      }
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
