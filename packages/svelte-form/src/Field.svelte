<script module lang="ts">
  import { shallow, useSelector } from '@tanstack/svelte-store'
  import { untrack } from 'svelte'
  import type {
    FieldApi,
    FieldApiOptions,
    FormApi,
    FieldValidators,
    ScopedErrorTypes,
    ToFieldError,
  } from '@tanstack/form-core'
  import type {
    AnyInternalFieldApi,
    AnyInternalFormApi,
    InternalBaseFieldMeta,
  } from '@tanstack/form-core/internals'

  interface InternalFieldOptions extends FieldApiOptions<
    any,
    any,
    any,
    any,
    any,
    any,
    any,
    any
  > {
    form: AnyInternalFormApi
  }

  function useDynamicFieldSelector<TSelected>(
    getField: () => AnyInternalFieldApi,
    getSelector: () => (field: AnyInternalFieldApi) => TSelected,
  ) {
    let selected = $state.raw(getSelector()(getField()))

    $effect(() => {
      const field = getField()
      const selector = getSelector()
      const update = () => {
        const next = selector(field)
        if (!shallow(selected, next)) selected = next
      }
      untrack(update)
      const subscription = field.atom.subscribe(update)
      return () => subscription.unsubscribe()
    })

    return {
      get current() {
        return selected
      },
    }
  }

  export function createField<
    TFieldData,
    TFieldName,
    TFieldValue,
    const TFieldValidators extends FieldValidators<
      TFieldData,
      TFieldValue,
      TFormData,
      NoInfer<TSubmitMeta>
    >,
    TInheritedFieldError,
    TFormData,
    TFormError extends ScopedErrorTypes,
    TSubmitMeta = undefined,
  >(
    options: () => FieldApiOptions<
      TFieldData,
      TFieldName,
      TFieldValue,
      TFieldValidators,
      TInheritedFieldError,
      TFormData,
      TFormError,
      NoInfer<TSubmitMeta>
    > & {
      form: AnyInternalFormApi & FormApi<TFormData, TFormError, TSubmitMeta>
    },
    array = false,
    subscribeToMeta = () => false,
  ): FieldApi<
    TFieldValue,
    ToFieldError<TFieldValidators, TInheritedFieldError>,
    FormApi<TFormData, TFormError, TSubmitMeta>
  > {
    const initialForm = options().form
    const resetVersion = useSelector(initialForm._atoms.resetVersion)
    const fieldApi = $derived.by(() => {
      resetVersion.current
      const current = options()
      return current.form._getOrCreateFieldApi(
        {
          ...current,
          name: current.name,
        } as never,
        'field',
      )
    })

    $effect.pre(() => {
      fieldApi._update(options() as InternalFieldOptions, 'field')
    })

    $effect(() => fieldApi._register())

    const selected = useDynamicFieldSelector(
      () => fieldApi,
      (): ((field: AnyInternalFieldApi) => any) => {
        if (!array) return (field) => ({ value: field.value, meta: field.meta })
        // Read outside the selector, so toggling it selects again.
        const withMeta = subscribeToMeta()
        return (field) => ({
          length: field.value.length,
          metaOrArrayVersion: withMeta
            ? field.meta
            : (field.meta as InternalBaseFieldMeta)._arrayVersion,
        })
      },
    )

    return new Proxy({} as AnyInternalFieldApi, {
      get(target, property) {
        if (Reflect.has(target, property)) return Reflect.get(target, property)
        const field = fieldApi
        const state = selected.current
        if (property === 'value') {
          return array ? field.value : (state as any).value
        }
        if (property === 'meta') {
          return array ? field.meta : (state as any).meta
        }
        if (property === 'errors') {
          return array ? field.errors : (state as any).meta.errors
        }
        const value = Reflect.get(field, property, field)
        return typeof value === 'function' ? value.bind(field) : value
      },
    }) as never
  }
</script>

<script lang="ts">
  import { setContext, type Snippet } from 'svelte'
  import { fieldContextKey } from './context-keys.js'

  interface Props extends InternalFieldOptions {
    array?: boolean
    subscribeToMeta?: boolean
    children: Snippet<[any]>
    fieldComponents?: Record<string, any>
  }

  let {
    children,
    array = false,
    subscribeToMeta = false,
    fieldComponents = {},
    ...fieldOptions
  }: Props = $props()

  const fieldApi = createField(
    () => fieldOptions,
    untrack(() => array),
    () => subscribeToMeta,
  )
  Object.assign(
    fieldApi,
    untrack(() => fieldComponents),
  )
  setContext(fieldContextKey, fieldApi)
</script>

{@render children(fieldApi)}
