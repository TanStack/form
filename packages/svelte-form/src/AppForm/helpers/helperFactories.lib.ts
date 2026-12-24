import { createContext } from 'svelte'
import { withComponentProps } from '../../utils.lib.js'
import { useFieldContext, useFormComponentContext } from '../contexts.lib.js'
import FormComponent from '../FormComponent.svelte'
import type { Component } from 'svelte'

type AnyComponent = Component<any>

function wrapField(
  Component: AnyComponent,
  fieldPropKey: string,
): AnyComponent {
  return ((internals: any, props: any) =>
    Component(
      internals,
      withComponentProps(props, { [fieldPropKey]: useFieldContext() }),
    )) as AnyComponent
}

export function fieldComponentFactory(): (options: {
  component: AnyComponent
  replaceProperty?: string
}) => AnyComponent {
  return ({ component, replaceProperty }) =>
    replaceProperty === undefined
      ? component
      : wrapField(component, replaceProperty)
}

export function prepareFormComponent({
  component: Component,
  replaceProperty,
}: {
  component: AnyComponent
  replaceProperty: string
}): AnyComponent {
  return ((internals: any, props: any) =>
    Component(
      internals,
      withComponentProps(props, {
        [replaceProperty]: useFormComponentContext(),
      }),
    )) as AnyComponent
}

/**
 * Renders a registered form component with its form as the form context, and
 * forwards the component's exports.
 */
export function bindFormComponent(
  component: AnyComponent,
  form: unknown,
): AnyComponent {
  return ((internals: any, props: any) => {
    const wrapper = FormComponent(internals, { form, component, props })
    // The component renders after this returns, so read its exports lazily.
    return new Proxy(
      {},
      {
        get: (_, property) => wrapper.getExports()?.[property],
        has: (_, property) => property in (wrapper.getExports() ?? {}),
      },
    )
  }) as AnyComponent
}

export function createFormContext(_options: unknown) {
  return createContext()
}
