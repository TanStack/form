import React from 'react'
import { useValueFieldSubscription } from '../../ReactForm/fieldSubscriptions.lib'
import {
  FormContext,
  useFieldContext,
  useFormComponentContext,
  useFormContext,
} from '../contexts.lib'
import type {
  AnyFormOptions,
  FormApi,
  FormOptionsApi,
} from '@tanstack/form-core'
import type { FunctionComponent, ReactNode } from 'react'
import type { ReactForm } from '../../types.public'
import type { FormContextData } from './formContext.public'
import type { AnyInternalFormApi } from '@tanstack/form-core/internals'

type AnyFieldComponent = (props: any) => React.ReactNode

export function wrapField(
  Component: AnyFieldComponent,
  fieldPropKey: string,
): AnyFieldComponent {
  function Injected(props: any) {
    const field = useValueFieldSubscription(useFieldContext())
    const newProps = { ...props, [fieldPropKey]: field }
    return <Component {...newProps} />
  }

  const Wrapper = function TanStackFormFieldWrapper(props: any) {
    if (Object.prototype.hasOwnProperty.call(props, fieldPropKey)) {
      return <Component {...props} />
    }
    return <Injected {...props} />
  }

  Wrapper.displayName = 'TanStackForm.FieldComponent'

  return Wrapper
}

export function fieldComponentFactory(): (options: {
  component: AnyFieldComponent
  replaceProperty?: string
}) => AnyFieldComponent {
  return ({ component, replaceProperty }) =>
    replaceProperty === undefined
      ? component
      : wrapField(component, replaceProperty)
}

export function prepareFormComponent({
  component: Component,
  replaceProperty,
}: {
  component: FunctionComponent<any>
  replaceProperty: string
}) {
  const Wrapper = function TanStackFormComponent(props: any) {
    const form = useFormComponentContext()
    const innerProps = { ...props, [replaceProperty]: form }
    return <Component {...innerProps} />
  }

  Wrapper.displayName = 'TanStackForm.FormComponent'
  return Wrapper
}

export function bindFormComponent(
  Component: FunctionComponent<any>,
  form: AnyInternalFormApi,
  name: string,
) {
  const Wrapper = function AppFormComponent(props: any) {
    return (
      // eslint-disable-next-line @eslint-react/no-context-provider -- Support React 18.
      <FormContext.Provider value={form}>
        <Component {...props} />
      </FormContext.Provider>
    )
  }

  Wrapper.displayName = `TanstackForm.${name}`
  return Wrapper
}

export function createFormContext<
  TOptions extends AnyFormOptions | FormOptionsApi<unknown>,
>(_options: TOptions): FormContextData<TOptions> {
  function Provider({
    form,
    children,
  }: {
    form: AnyInternalFormApi
    children?: ReactNode
  }) {
    return (
      // eslint-disable-next-line @eslint-react/no-context-provider -- Support React 18.
      <FormContext.Provider value={form}>{children}</FormContext.Provider>
    )
  }

  Provider.displayName = 'TanStackForm.Provider'

  return {
    Provider: Provider as never,
    useFormContext: useFormContext as never,
  }
}
