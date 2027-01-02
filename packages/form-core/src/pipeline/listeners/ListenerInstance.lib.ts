import { PipelineInstance } from '../pipelineInstance.lib'
import type { InstanceOwners } from '../../types.lib'
import type { WatchUpdate } from '../../FieldApi/linkedFields.lib'
import type { AnyFormListener } from './formListeners.public'
import type { AnyFieldListener, FormGroupListener } from './listeners.public'
import type { ListenerContext } from './listenerContext.lib'
import type { Awaitable } from '../../types.public'

export type ListenerDefinition = GetDefinition<ListenerScope>

type ListenerScope = 'form' | 'field' | 'group'

type GetDefinition<TScope extends ListenerScope> = {
  form: AnyFormListener
  field: AnyFieldListener
  group: FormGroupListener<any, any, any, any, any>
}[TScope]

interface ListenerRunInput {
  createContext: (signal: AbortSignal) => ListenerContext
}

export type AnyListenerInstance = ListenerInstance<any>

export type ListenerInstances<TScope extends ListenerScope> = Array<
  ListenerInstance<TScope>
> | null

export interface UpdateListenerInstancesOptions<TScope extends ListenerScope> {
  owner: InstanceOwners[TScope]
  definitions: ReadonlyArray<GetDefinition<TScope>> | null | undefined
  previousDefinitions?: ReadonlyArray<GetDefinition<TScope>> | null
  instances: ListenerInstances<TScope>
  scope: TScope
  watches?: WatchUpdate
  onBeforeDispose?: (instance: ListenerInstance<TScope>) => void
}

/** Runtime state owned by one installed listener occurrence. */
export class ListenerInstance<
  TScope extends ListenerScope,
> extends PipelineInstance<ListenerRunInput, void> {
  /** Updates installed listener instances by slot. */
  static update<TScope extends ListenerScope>({
    owner,
    definitions,
    previousDefinitions,
    instances,
    scope,
    watches,
    onBeforeDispose,
  }: UpdateListenerInstancesOptions<TScope>): ListenerInstances<TScope> {
    if (
      previousDefinitions &&
      previousDefinitions.length !== (definitions?.length ?? 0)
    ) {
      console.warn(
        'TanStack Form: The length of the listener array should not change after initialization',
      )
    }

    if (!definitions || definitions.length === 0) {
      instances?.forEach((instance) => {
        watches?.detach(instance)
        instance.dispose(onBeforeDispose)
      })
      return null
    }

    const nextInstances = instances ?? []

    definitions.forEach((definition, index) => {
      const instance = nextInstances[index]

      if (instance) {
        instance.updateDefinition(definition, watches)
      } else {
        nextInstances[index] = new ListenerInstance<TScope>({
          owner,
          index,
          definition,
          scope,
        })
        watches?.update(nextInstances[index])
      }
    })

    return nextInstances
  }

  /** The current listener definition associated with this stable instance. */
  definition: GetDefinition<TScope>
  /** Whether this listener has been permanently disposed. */
  disposed = false

  readonly owner: InstanceOwners[TScope]
  readonly index: number
  constructor({
    owner,
    index,
    definition,
  }: {
    owner: InstanceOwners[TScope]
    index: number
    definition: GetDefinition<TScope>
    scope: TScope
  }) {
    super()
    this.owner = owner
    this.index = index
    this.definition = definition
  }

  /** Replaces the definition while preserving this instance and runtime state. */
  updateDefinition(
    definition: GetDefinition<TScope>,
    watches?: WatchUpdate,
  ): void {
    if (this.disposed) return

    const previous = this.definition
    this.definition = definition
    watches?.update(
      this,
      'watchFields' in previous ? previous.watchFields : undefined,
    )
  }

  execute(input: ListenerRunInput, signal: AbortSignal): Awaitable<void> {
    if (this.disposed || signal.aborted) return

    const definition = this.definition
    const context = input.createContext(signal)
    return definition.run(context as never)
  }

  /** Cancels transient execution while preserving identity and dependencies. */
  resetRuntime(): void {
    if (this.disposed) return

    this.cancelCurrentExecution?.()
  }

  /** Permanently disposes this listener and releases its runtime state. */
  dispose(onBeforeDispose?: (instance: this) => void): void {
    if (this.disposed) return

    onBeforeDispose?.(this)
    this.resetRuntime()
    this.disposed = true
  }
}
