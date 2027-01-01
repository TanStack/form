import React from 'react'
import { useValueFieldSubscription } from '../../ReactForm/fieldSubscriptions.lib'
import { FieldContext, FormContext, useFormContext } from '../contexts.lib'
import type { AnyFormOptions, FormOptionsApi } from '@tanstack/form-core'
import type { FunctionComponent, ReactNode } from 'react'
import type { FormContextData } from './formContext.public'
import type {
  AnyInternalFieldApi,
  AnyInternalFormApi,
} from '@tanstack/form-core/internals'

type AnyFieldComponent = (props: any) => React.ReactNode

export function wrapField(
  Component: AnyFieldComponent,
  fieldPropKey: string,
): AnyFieldComponent {
  function Injected({
    fieldApi,
    props,
  }: {
    fieldApi: AnyInternalFieldApi
    props: any
  }) {
    const field = useValueFieldSubscription(fieldApi)
    return React.createElement(Component, { ...props, [fieldPropKey]: field })
  }

  const Wrapper = function TanStackFormFieldWrapper(props: any) {
    const field = React.useContext(FieldContext)
    if (field === null || Object.hasOwn(props, fieldPropKey)) {
      return <Component {...props} />
    }
    return <Injected fieldApi={field} props={props} />
  }

  Wrapper.displayName = 'TanStackForm.FieldComponent'

  return Wrapper
}

export function prepareFieldComponent({
  component,
  replaceProperty,
}: {
  component: AnyFieldComponent
  replaceProperty: string
}) {
  return wrapField(component, replaceProperty)
}

export function renderWithRef(
  Component: FunctionComponent<any>,
  props: object,
  ref: React.ForwardedRef<unknown>,
) {
  return ref === null ? (
    <Component {...props} />
  ) : (
    <Component {...props} ref={ref} />
  )
}

export function prepareFormComponent({
  component: Component,
  replaceProperty,
}: {
  component: FunctionComponent<any>
  replaceProperty: string
}) {
  // eslint-disable-next-line @eslint-react/no-forward-ref -- Support React 18.
  const Wrapper = React.forwardRef((props, ref) => {
    const form = React.useContext(FormContext)
    const innerProps =
      form === null || Object.hasOwn(props, replaceProperty)
        ? props
        : { ...props, [replaceProperty]: form }
    return renderWithRef(Component, innerProps, ref)
  })

  Wrapper.displayName = 'TanStackForm.FormComponent'
  return Wrapper
}

export function bindFormComponent(
  Component: FunctionComponent<any>,
  form: AnyInternalFormApi,
  name: string,
) {
  // eslint-disable-next-line @eslint-react/no-forward-ref -- Support React 18.
  const Wrapper = React.forwardRef((props, ref) => {
    return (
      // eslint-disable-next-line @eslint-react/no-context-provider -- Support React 18.
      <FormContext.Provider value={form}>
        {renderWithRef(Component, props, ref)}
      </FormContext.Provider>
    )
  })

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
