import {
  InternalFieldGroupApi,
  defineFieldGroupFieldsRuntime,
  fieldGroupHelperRuntime,
} from '@tanstack/form-core/internals'
import { withComponentProps } from '../utils.lib.js'
import { createReactiveState } from '../reactiveState.lib.js'
import type { Component } from 'svelte'
import type { AnyFieldGroupApi } from './FieldGroupApi.public.js'
import type { InternalSvelteFormApi } from '../SvelteForm/SvelteFormApi.lib.svelte.js'

function attachSvelteFieldGroupComponents(
  group: InternalFieldGroupApi,
): AnyFieldGroupApi {
  const form = group.form as InternalSvelteFormApi
  const resolveProps = (props: any) =>
    new Proxy(props, {
      get(target, property, receiver) {
        if (
          property === 'name' ||
          property === 'validators' ||
          property === 'listeners'
        ) {
          return Reflect.get(
            group._getFormFieldOptions({ ...target }, withComponentProps),
            property,
          )
        }
        return Reflect.get(target, property, receiver)
      },
    })

  const api = Object.assign(group, {
    Field: (internals: any, props: any) =>
      form.Field(internals, resolveProps(props)),
    ArrayField: (internals: any, props: any) =>
      form.ArrayField(internals, resolveProps(props)),
  })
  Object.defineProperties(api, {
    value: { configurable: true, get: createReactiveState(group.atom) },
    state: { configurable: true, get: () => form.state },
  })
  return api as never
}

export function defineFieldGroupRuntime<
  TFields extends Record<string, unknown>,
>(defineFieldGroupFn: (helperRuntime: any) => TFields) {
  const fields = defineFieldGroupFieldsRuntime(
    defineFieldGroupFn(fieldGroupHelperRuntime),
  )

  return {
    fields,
    bindComponent: (Component: Component<any>, fieldsPropName: string) =>
      withFieldsRuntime(fields, Component, fieldsPropName),
  }
}

function withFieldsRuntime(
  fields: Record<string, unknown>,
  Component: Component<any>,
  fieldsPropName: string,
) {
  const fieldNames = Object.keys(fields)
  return ((internals: any, props: any) => {
    const form = props.form
    if (!form) {
      throw new Error('TanStack Form: Field groups must receive a `form` prop.')
    }
    const api = attachSvelteFieldGroupComponents(
      new InternalFieldGroupApi({
        form,
        fieldNames,
        getBindings: () => props[fieldsPropName],
      }),
    )
    return Component(
      internals,
      withComponentProps(props, {
        form: undefined,
        [fieldsPropName]: api,
      }),
    )
  }) as Component<any>
}
