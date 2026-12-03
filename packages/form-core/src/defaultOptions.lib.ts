import type {
  ComposableDefault,
  DefaultFieldOptions,
  DefaultFormGroupOptions,
  DefaultFormOptions,
  DefaultOptionConfig,
} from './defaultOptions.public'
import type { ListenerDefinition } from './pipeline/listeners/ListenerInstance.lib'
import type { Awaitable } from './types.public'

type AnyDefaultOptions =
  DefaultFormOptions | DefaultFieldOptions | DefaultFormGroupOptions

type InvalidSubmitCallback<TContext> = (context: TContext) => Awaitable<void>

interface ComposableOptions {
  listeners?: Array<ListenerDefinition>
  // Each form or group supplies its own context; composition only forwards it.
  onSubmitInvalid?: InvalidSubmitCallback<never>
}

type ComposableOptionDefaults = {
  [K in keyof ComposableOptions]: ComposableDefault<ComposableOptions[K]>
}

function isDefaultConfig<TValue>(
  option: ComposableDefault<TValue>,
): option is DefaultOptionConfig<TValue> {
  return option !== null && typeof option === 'object' && 'value' in option
}

function unwrapDefault<TValue>(
  option: ComposableDefault<TValue>,
): DefaultOptionConfig<TValue> {
  return isDefaultConfig(option)
    ? option
    : { value: option, behaviour: 'replaceDefault' }
}

function composeListeners<TListener>(
  {
    value: defaultValue,
    behaviour,
  }: DefaultOptionConfig<Array<TListener> | undefined>,
  localOptions: { listeners?: Array<TListener> },
): Array<TListener> | undefined {
  if (!('listeners' in localOptions)) return defaultValue

  const localValue = localOptions.listeners
  if (behaviour === 'replaceDefault') return localValue
  if (localValue === undefined) return defaultValue
  if (defaultValue === undefined) return localValue

  return behaviour === 'defaultFirst'
    ? [...defaultValue, ...localValue]
    : [...localValue, ...defaultValue]
}

function composeInvalidSubmitCallbacks<TContext>(
  {
    value: defaultValue,
    behaviour,
  }: DefaultOptionConfig<InvalidSubmitCallback<TContext> | undefined>,
  localOptions: { onSubmitInvalid?: InvalidSubmitCallback<TContext> },
): InvalidSubmitCallback<TContext> | undefined {
  if (!('onSubmitInvalid' in localOptions)) return defaultValue

  const localValue = localOptions.onSubmitInvalid
  if (behaviour === 'replaceDefault') return localValue
  if (localValue === undefined) return defaultValue
  if (defaultValue === undefined) return localValue

  return async (context) => {
    if (behaviour === 'defaultFirst') {
      await defaultValue(context)
      await localValue(context)
    } else {
      await localValue(context)
      await defaultValue(context)
    }
  }
}

/** Resolves local options without mutating either input. */
export function resolveDefaultOptions<TOptions extends object>(
  options: TOptions,
  defaultOptions?: AnyDefaultOptions,
): TOptions {
  if (!defaultOptions) return options

  const composableDefaults: ComposableOptionDefaults = defaultOptions
  const resolvedOptions = { ...options } as TOptions &
    ComposableOptions &
    Pick<DefaultFormOptions, 'errorVisibility'>

  if (
    'errorVisibility' in defaultOptions &&
    resolvedOptions.errorVisibility === undefined
  ) {
    resolvedOptions.errorVisibility = defaultOptions.errorVisibility
  }

  if (composableDefaults.listeners !== undefined) {
    resolvedOptions.listeners = composeListeners(
      unwrapDefault(composableDefaults.listeners),
      resolvedOptions,
    )
  }

  if (composableDefaults.onSubmitInvalid !== undefined) {
    resolvedOptions.onSubmitInvalid = composeInvalidSubmitCallbacks(
      unwrapDefault(composableDefaults.onSubmitInvalid),
      resolvedOptions,
    )
  }

  return resolvedOptions
}
