import type { InstanceOwners } from '../types.lib'
import type { AnyInternalFieldApi as Field } from './FieldApi.lib'
import type { FieldDependencyChange } from '../devtoolsBridge.lib'
import type { ListenerInstance } from '../pipeline/listeners/ListenerInstance.lib'
import type { ValidatorInstance } from '../pipeline/validation/ValidatorInstance.lib'

type Instance =
  | ListenerInstance<keyof InstanceOwners>
  | ValidatorInstance<keyof InstanceOwners>
export type Watcher =
  ListenerInstance<'field' | 'group'> | ValidatorInstance<'field' | 'group'>
export type FieldWatchRegistry = Map<string, Set<Watcher>>

function canWatch(instance: Instance): instance is Watcher {
  return instance.owner._scope !== 'form'
}

/** Update each slot independently, then prune after all slots have updated. */
export class WatchUpdate {
  private removed?: Set<string>
  private field: Field
  private changes?: FieldDependencyChange[]

  constructor(field: Field, changes?: FieldDependencyChange[]) {
    this.field = field
    this.changes = changes
  }

  update(instance: Instance, previous?: ReadonlyArray<string>) {
    if (!canWatch(instance)) return
    this.replace(instance, previous, instance.definition.watchFields)
  }

  detach(instance: Instance) {
    if (canWatch(instance)) {
      this.replace(instance, instance.definition.watchFields)
    }
  }

  private replace(
    instance: Watcher,
    previous?: ReadonlyArray<string>,
    next?: ReadonlyArray<string>,
  ) {
    if (!previous && !next) return

    const field = this.field
    const listener = !('validatorScope' in instance)
    const registry = listener
      ? field.form._watchingListenerFields
      : field.form._watchingValidatorFields

    for (const name of previous ?? []) {
      if (next?.includes(name)) continue
      const watchers = registry.get(name)
      if (!watchers?.delete(instance)) continue

      field._watchCount--
      if (watchers.size === 0) {
        registry.delete(name)
        if (listener) {
          this.removed ??= new Set()
          this.removed.add(name)
        }
      }
      this.changes?.push({ sourceFieldName: name, watchingField: field })
    }

    for (const name of next ?? []) {
      this.changes?.push({ sourceFieldName: name, watchingField: field })

      let watchers = registry.get(name)
      if (!watchers) {
        watchers = new Set()
        registry.set(name, watchers)
      }
      // A reset can detach watches while keeping the same definitions.
      if (watchers.has(instance)) continue

      watchers.add(instance)
      field._watchCount++
      if (listener) {
        field.form._getOrCreateFieldApi({ name }, 'internal')
      }
    }
  }

  finish() {
    if (!this.removed) return

    const field = this.field
    for (const name of this.removed) {
      if (field.form._watchingListenerFields.has(name)) continue
      field.form._tryGetFieldApi(name)?._pruneIfUnused()
    }
  }
}

export function attachFieldWatches(field: Field) {
  const owner = field._formGroup ?? field
  const watches = new WatchUpdate(field)
  owner._listenerInstances?.forEach((instance) => watches.update(instance))
  owner._validatorInstances?.forEach((instance) => watches.update(instance))
}

export function removeFieldWatches(
  field: Field,
  changes?: FieldDependencyChange[],
) {
  if (!field._watchCount) return
  const owner = field._formGroup ?? field
  const watches = new WatchUpdate(field, changes)
  owner._listenerInstances?.forEach((instance) => watches.detach(instance))
  owner._validatorInstances?.forEach((instance) => watches.detach(instance))
  watches.finish()
}

export interface FieldTriggers {
  /** First field whose event reached the owner without a watch. */
  sourceField?: Field
  matches?: Map<Instance, Field>
}

// A removed origin still makes a callback eligible. Omit it only in public contexts.
export function liveOrigin(field?: Field | null): Field | undefined {
  if (!field) return
  if (field._isKilled) return
  return field
}
