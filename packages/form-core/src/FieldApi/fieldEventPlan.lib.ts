import { batch } from '@tanstack/store'
import { removeFieldWatches } from './linkedFields.lib'
import {
  collectFieldSubtree,
  visitFieldAndAncestors,
  visitFieldSubtree,
} from './fieldTraversal.lib'
import type {
  FieldTriggers,
  FieldWatchRegistry,
  Watcher,
} from './linkedFields.lib'
import type { AnyInternalFieldApi as Field } from './FieldApi.lib'
import type { AnyInternalFormApi as Form } from '../FormApi/FormApi.lib'
import type { AnyInternalFormGroupApi as Group } from '../FormGroupApi/FormGroupApi.lib'
import type { FieldListenerTriggers } from '../pipeline/listeners/listeners.public'
import type { FieldEventOptions, InstanceOwner as Owner } from '../types.lib'

type Event = 'change' | 'blur'

interface Entry extends FieldTriggers {
  owner: Owner
  event: Event
  groupField?: Field
  cleanupOrigins?: Set<Field | null>
}

interface Slots {
  change?: Entry
  blur?: Entry
  changeRuns: number
  blurRuns: number
}

function entryFor(owner: Owner, event: Event): Entry {
  return {
    owner,
    event,
    groupField: owner._scope === 'group' ? owner._groupField : undefined,
  }
}

function hasGroupFieldChanged({ owner, groupField }: Entry): boolean {
  return owner._scope === 'group' && groupField !== owner._groupField
}

function isLive(owner: Owner, groupField?: Field) {
  if (owner._scope === 'form') return true
  if (owner._scope === 'field') return !owner._isKilled
  return (
    groupField === owner._groupField &&
    !groupField._isKilled &&
    groupField._formGroup === owner
  )
}

function recordTrigger(
  entry: FieldTriggers,
  origin: Field,
  instance?: Watcher,
) {
  // The first matching field wins. Once the owner has a source field,
  // every callback has an origin, so later watches cannot change it.
  if (entry.sourceField) return
  if (instance === undefined) {
    entry.sourceField = origin
    return
  }

  entry.matches ??= new Map()
  if (!entry.matches.has(instance)) {
    entry.matches.set(instance, origin)
  }
}

function addOrigin(entry: Entry, origin: Field) {
  if (!entry.sourceField) {
    entry.sourceField = origin
    return
  }

  if (entry.cleanupOrigins) {
    entry.cleanupOrigins.add(origin)
    return
  }

  if (entry.sourceField !== origin) {
    entry.cleanupOrigins = new Set([entry.sourceField, origin])
  }
}

function shouldSkipListeners(slots: Slots, { owner, event }: Entry): boolean {
  const counter = event === 'change' ? 'changeRuns' : 'blurRuns'
  slots[counter]++
  const runs = slots[counter]

  if (runs > 5) {
    const scope = owner._scope === 'form' ? 'the form' : `'${owner.name}'`
    console.warn(
      `TanStack Form: Skipping further ${event} listeners for ${scope} after five passes`,
    )
    return true
  }

  return false
}

class PendingEvents {
  entries: Entry[] = []
  owners = new Map<Owner, Slots>()

  get(owner: Owner, event: Event) {
    let slots = this.owners.get(owner)
    if (!slots) {
      slots = { changeRuns: 0, blurRuns: 0 }
      this.owners.set(owner, slots)
    }
    let entry = slots[event]
    if (!entry || hasGroupFieldChanged(entry)) {
      entry = entryFor(owner, event)
      slots[event] = entry
      this.entries.push(entry)
    }
    return entry
  }

  flush(phase: 'listeners' | 'validation') {
    for (const entry of this.entries) {
      const { owner, event, groupField } = entry
      const slots = this.owners.get(owner)!
      // A reset can cancel this entry and append another for the same owner.
      if (slots[event] !== entry) continue
      // Writes during this pipeline append a new pass after pending peers.
      slots[event] = undefined

      if (!isLive(owner, groupField)) continue

      if (phase === 'listeners') {
        if (shouldSkipListeners(slots, entry)) continue
        notify(owner, event, entry)
      } else if (owner._scope === 'group') {
        owner._runGroupValidation(event, {
          catchErrors: true,
          triggers: entry,
          fieldApi: entry.sourceField,
          cleanupOrigins: entry.cleanupOrigins,
        })
      } else if (owner._scope === 'field') {
        owner._runFieldValidation(event, {
          catchErrors: true,
          triggers: entry,
          _invalidateOnChange: entry.sourceField !== undefined,
        })
      }
    }
  }
}

function notify(
  owner: Owner,
  event: FieldListenerTriggers,
  triggers?: FieldTriggers,
  meta?: unknown,
) {
  if (owner._scope === 'group') {
    owner._notifyListener(event, triggers?.sourceField, meta, triggers)
  } else if (owner._scope === 'field') {
    owner._notifyListener(event, triggers, meta)
  } else if (event !== 'unmount') {
    owner._notifyFormListener(event, triggers?.sourceField ?? null)
  }
}

/** Capture source fields and their watchers before running callbacks. */
export class ListenerNotifications {
  private sourceFields: Set<Field>
  private watchingFields: Map<Field, FieldTriggers>
  private watchingGroups: Map<Group, FieldTriggers & { groupField: Field }>
  private group?: Group

  constructor({
    group,
    initialFields,
  }: {
    group?: Group | null
    initialFields?: ReadonlyArray<Field>
  }) {
    this.group = group ?? undefined
    this.watchingGroups = new Map()
    this.watchingFields = new Map()
    this.sourceFields = new Set()

    if (initialFields) {
      for (const field of initialFields) this.add(field)
    }
  }

  add(field: Field) {
    this.sourceFields.add(field)
    this.watchingFields.delete(field)

    const registry = field.form._watchingListenerFields
    if (!registry.size) return

    for (const instance of registry.get(field.name) ?? []) {
      const owner = instance.owner
      if (owner._scope === 'group') {
        if (owner === this.group) continue

        let entry = this.watchingGroups.get(owner)
        if (!entry) {
          entry = { groupField: owner._groupField }
          this.watchingGroups.set(owner, entry)
        }

        recordTrigger(entry, field, instance)
      } else if (!this.sourceFields.has(owner)) {
        let entry = this.watchingFields.get(owner)
        if (!entry) {
          entry = {}
          this.watchingFields.set(owner, entry)
        }
        recordTrigger(entry, field, instance)
      }
    }
  }

  run(
    event: 'mount' | 'unmount' | 'reset' | 'submit',
    meta?: unknown,
    isActive: () => boolean = () => true,
  ) {
    for (const field of this.sourceFields) {
      if (!isActive()) return
      if (!field._isKilled) {
        notify(field, event, undefined, meta)
      }
    }

    for (const [field, entry] of this.watchingFields) {
      if (!isActive()) return
      if (!field._isKilled) {
        notify(field, event, entry, meta)
      }
    }

    for (const [owner, entry] of this.watchingGroups) {
      if (!isActive()) return
      if (isLive(owner, entry.groupField)) {
        notify(owner, event, entry, meta)
      }
    }
  }
}

function updateEventMeta(
  field: Field,
  isSource: boolean,
  options: FieldEventOptions,
) {
  const dirty = isSource && options.markAsDirty
  const touched = isSource && options.markAsTouched
  const blurred = options.markAsBlurred
  if (!dirty && !touched && !blurred) return

  const meta = field.meta
  if (
    (dirty && !meta.isSelfDirty) ||
    (touched && !meta.isSelfTouched) ||
    (blurred && !meta.isBlurred)
  ) {
    field._setMeta((prev) => ({
      ...prev,
      isDirty: dirty || prev.isDirty,
      isTouched: touched || prev.isTouched,
      isBlurred: blurred || prev.isBlurred,
    }))
  }
}

export class FieldEventPlan {
  private listeners?: PendingEvents
  private fields?: PendingEvents
  private groups?: PendingEvents
  // Form validation needs no queue or owner lookup.
  private change?: Entry
  private blur?: Entry
  private first?: Event
  temporary?: Field[]

  /**
   * Queues listeners and validators as the event walks up from the source
   * field. A group intercepts the event before it reaches the form.
   */
  notifyUp(field: Field, event: Event, options: FieldEventOptions) {
    if (field._isKilled) return
    const form = field.form
    let owner: Group | Form = form
    let watches: Watch[] | undefined
    const validate = options.causeValidation

    visitFieldAndAncestors(field, (current, stop) => {
      const isSource = current === field
      const notifyListeners = isSource || options.notifyParentFields
      if (notifyListeners) updateEventMeta(current, isSource, options)

      watches = this.discover({
        current,
        origin: field,
        event,
        notifyListeners,
        validate,
        watches,
      })

      if (current._formGroup) {
        owner = current._formGroup
        return stop
      }

      return
    })
    if (event === 'change') {
      form._clearStaleErrors(field, validate)
    }
    if (watches) {
      this.scheduleWatches(event, watches, 'field')
    }
    if (owner === form && watches) {
      this.scheduleWatches(event, watches, 'group')
    }
    this.scheduleListener(owner, event, field)

    if (validate) {
      this.scheduleValidation(owner, event, field)
    }
    if (owner !== form && watches) {
      this.scheduleWatches(event, watches, 'group')
    }
  }

  /**
   * Queues change validation for the field, its subfields, and any validators
   * watching them. Skips listeners.
   */
  validateChangeDown(field: Field) {
    let watches: Watch[] | undefined
    visitFieldSubtree(field, (current) => {
      watches = this.discover({
        current,
        origin: current,
        event: 'change',
        notifyListeners: false,
        validate: true,
        watches,
      })
    })
    if (watches) {
      this.scheduleWatches('change', watches, 'field')
      this.scheduleWatches('change', watches, 'group')
    }
  }

  /** Notifies the field and its direct watchers only on mount and unmount. */
  static notifyLifecycle(field: Field, event: 'mount' | 'unmount') {
    const registry = field.form._watchingListenerFields
    if (!registry.size || !registry.has(field.name)) {
      if (field._listenerInstances) {
        withFieldEvents(field.form, () => notify(field, event))
      }
      return
    }
    const notifications = new ListenerNotifications({ initialFields: [field] })
    withFieldEvents(field.form, () => notifications.run(event))
  }

  /** Captures external watchers before reset to notify each once afterward. */
  notifyReset(
    target: Field | Group | null,
    restore: (fields: Field[]) => void,
  ) {
    const resettingGroup = target?._scope === 'group'
    const group = resettingGroup ? target : undefined
    const root = resettingGroup ? target._groupField : target
    const fields = root ? collectFieldSubtree(root) : []
    if (root) {
      this.cancelPending(root, group)
    }

    const notifications = new ListenerNotifications({
      group,
      initialFields: fields,
    })

    restore(fields)

    group?._notifyListener('reset')
    notifications.run('reset')
  }

  /** A full reset replaces the fields and already covers all watchers. */
  notifyFormReset(form: Form, restore: () => Field[]) {
    this.cancelPending()
    const groups = Array.from(form._formGroups)
    const fields = restore()
    this.temporary = fields

    for (const field of fields) {
      if (!field._isKilled) {
        notify(field, 'reset')
      }
    }
    for (const group of groups) {
      group._notifyListener('reset')
    }

    form._notifyFormListener('reset', null)
  }

  /**
   * Cancels queued events on reset or removal. Stale error cleanup can move
   * to the parent while callbacks still receive the original field.
   */
  cancelPending(root?: Field, group?: Group) {
    function adjust(entry?: Entry) {
      if (!entry?.sourceField || !root) return

      const parent = root._parent._isRoot ? null : root._parent

      if (entry.cleanupOrigins) {
        for (const field of entry.cleanupOrigins) {
          if (field && inScope(field, root)) {
            entry.cleanupOrigins.delete(field)
            entry.cleanupOrigins.add(parent)
          }
        }
      } else if (inScope(entry.sourceField, root)) {
        entry.cleanupOrigins = new Set([parent])
      }
    }

    for (const queue of [this.listeners, this.fields, this.groups]) {
      if (!queue) continue

      for (const [owner, slots] of queue.owners) {
        if (
          !root ||
          owner === group ||
          (owner._scope === 'field' && inScope(owner, root))
        ) {
          slots.blur = undefined
          slots.change = undefined
        } else if (queue === this.groups) adjust(slots.change)
      }
    }

    if (!root) {
      this.first = undefined
      this.blur = undefined
      this.change = undefined
    } else {
      adjust(this.change)
    }
  }

  private discover({
    current,
    origin,
    event,
    notifyListeners,
    validate,
    watches,
  }: {
    current: Field
    origin: Field
    event: Event
    notifyListeners: boolean
    validate: boolean
    watches?: Watch[]
  }) {
    const form = current.form

    if (notifyListeners) {
      this.scheduleListener(current, event, origin)
    }
    if (validate) {
      this.scheduleValidation(current, event, origin)
    }
    const watchListeners =
      notifyListeners && form._watchingListenerFields.size > 0
    const watchValidators = validate && form._watchingValidatorFields.size > 0

    if (watchListeners || watchValidators) {
      const path = current.name
      if (watchListeners) {
        watches = collect(form._watchingListenerFields, path, origin, watches)
      }
      if (watchValidators) {
        watches = collect(form._watchingValidatorFields, path, origin, watches)
      }
    }
    return watches
  }

  private scheduleWatches(
    event: Event,
    watches: Watch[],
    scope: 'field' | 'group',
  ) {
    for (const { instance, origin } of watches) {
      const owner = instance.owner
      if (owner._scope !== scope) continue

      if ('validatorScope' in instance) {
        this.scheduleValidation(owner, event, origin, instance)
      } else {
        this.scheduleListener(owner, event, origin, instance)
      }
    }
  }

  private scheduleListener(
    owner: Owner,
    event: Event,
    origin: Field,
    instance?: Watcher,
  ) {
    if (!owner._listenerInstances) return
    this.listeners ??= new PendingEvents()
    recordTrigger(this.listeners.get(owner, event), origin, instance)
  }

  private scheduleValidation(
    owner: Owner,
    event: Event,
    origin: Field,
    instance?: Watcher,
  ) {
    if (!owner._validatorInstances) return
    if (owner._scope === 'group') {
      this.groups ??= new PendingEvents()
      const entry = this.groups.get(owner, event)
      if (instance === undefined && event === 'change') {
        addOrigin(entry, origin)
      } else {
        recordTrigger(entry, origin, instance)
      }
    } else if (owner._scope === 'field') {
      this.fields ??= new PendingEvents()
      recordTrigger(this.fields.get(owner, event), origin, instance)
    } else {
      this.first ??= event
      this[event] ??= entryFor(owner, event)

      const entry = this[event]
      if (event === 'change') {
        addOrigin(entry, origin)
      } else {
        entry.sourceField ??= origin
      }
    }
  }

  flush(form: Form) {
    this.listeners?.flush('listeners')
    this.fields?.flush('validation')
    this.groups?.flush('validation')

    const run = (entry?: Entry) => {
      if (entry) {
        form._runFormValidation(entry.event, {
          catchErrors: true,
          fieldApiOverride: entry.sourceField,
          cleanupOrigins: entry.cleanupOrigins,
        })
      }
    }
    if (this.first === 'blur') {
      run(this.blur)
      run(this.change)
    } else {
      run(this.change)
      run(this.blur)
    }
  }
}

/** Batches nested writes so validation sees synchronous listener changes. */
export function withFieldEvents(
  form: Form,
  action: (plan: FieldEventPlan) => void,
) {
  if (form._eventPlan) {
    return action(form._eventPlan)
  }
  batch(() => {
    const plan = new FieldEventPlan()
    form._eventPlan = plan
    try {
      action(plan)
      plan.flush(form)
    } finally {
      form._eventPlan = null
      if (plan.temporary) {
        releaseTemporaryFields(plan.temporary)
      }
    }
  })
}

function inScope(field: Field, root: Field) {
  let current = field
  while (current !== root) {
    if (current._parent._isRoot) return false
    current = current._parent
  }
  return true
}

interface Watch {
  instance: Watcher
  origin: Field
}

function collect(
  registry: FieldWatchRegistry,
  path: string,
  origin: Field,
  watches?: Watch[],
) {
  const instances = registry.get(path)
  if (!instances) return watches

  for (const instance of instances) {
    watches ??= []
    watches.push({ instance, origin })
  }
  return watches
}

// Leave registration to the adapter. An async reset listener may still
// be using a replacement field, so removing watches must not dispose it.
function releaseTemporaryFields(fields: Field[]) {
  for (const field of fields) {
    if (field._isKilled || field._fieldOptionsInitialized) continue
    removeFieldWatches(field)
  }
  for (const field of fields) {
    field._pruneIfUnused()
  }
}
