import { setContext } from 'svelte'
import { withComponentProps } from '../utils.lib.js'
import { formContextKey } from '../context-keys.js'
import {
  useFieldContext,
  useFormComponentContext,
  useFormContext,
} from './contexts.lib'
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

/** Renders a registered form component with its form as the form context. */
export function bindFormComponent(
  component: AnyComponent,
  form: unknown,
): AnyComponent {
  return ((internals: any, props: any) =>
    FormComponent(
      internals,
      withComponentProps(props, {
        tanstackForm: form,
        tanstackFormComponent: component,
      }),
    )) as AnyComponent
}

export function createFormContext(
  _options: unknown,
): [get: () => unknown, set: <TForm>(form: TForm) => TForm] {
  return [useFormContext, (form) => setContext(formContextKey, form)]
}
