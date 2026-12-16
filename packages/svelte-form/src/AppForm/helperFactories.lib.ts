import { createContext } from 'svelte'
import { forwardExports, withComponentProps } from '../utils.lib.js'
import { useFieldContext, useFormComponentContext } from './contexts.lib'
import FormComponent from './FormComponent.svelte'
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
    return forwardExports(() => wrapper.getExports())
  }) as AnyComponent
}

export function createFormContext(_options: unknown) {
  return createContext()
}
