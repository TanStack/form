import React, { useEffect, useRef } from 'react'
import { InternalFormGroupApi } from '@tanstack/form-core/internals'
import { Subscribe } from '../Subscribe.public'
import { useIsomorphicLayoutEffect } from '../utils.lib'
import {
  useArrayFieldSubscription,
  useValueFieldSubscription,
} from './fieldSubscriptions.lib'
import { useField } from './useField.lib'
import type { FieldOptionsScope } from '@tanstack/form-core/internals'
import type { InternalReactFormApi } from './ReactFormApi.lib'
import type { FunctionComponent, ReactNode } from 'react'
import type {
  ReactFormFieldProps,
  ReactFormGroupProps,
  ReactFormSubscribeProps,
} from './Components.public'

type AnyFieldComponent = FunctionComponent<
  ReactFormFieldProps<any, any, any, any, never, any, any, any, any>
>

export function createFieldComponent(
  form: InternalReactFormApi,
  scope: FieldOptionsScope,
): AnyFieldComponent {
  const TanStackFormField: AnyFieldComponent = (props) => {
    const fieldApi = useField({ ...props, form }, scope)
    const field = useValueFieldSubscription(fieldApi)

    return props.children(field)
  }

  TanStackFormField.displayName = 'TanStackForm.Field'

  return TanStackFormField
}

type AnyArrayFieldComponent = {
  (props: any): ReactNode
  displayName?: string
}

export function createArrayFieldComponent(
  form: InternalReactFormApi,
  scope: FieldOptionsScope,
): AnyArrayFieldComponent {
  const TanStackFormArrayField: AnyArrayFieldComponent = (props) => {
    const fieldApi = useField({ ...props, form }, scope)
    const field = useArrayFieldSubscription(fieldApi, props.subscribeToMeta)

    return props.children(field)
  }

  TanStackFormArrayField.displayName = 'TanStackForm.ArrayField'

  return TanStackFormArrayField
}

type AnySubscribeComponent = {
  (props: ReactFormSubscribeProps<any, any, any>): ReactNode
  displayName?: string
}

export function createSubscribeComponent(
  form: InternalReactFormApi,
): AnySubscribeComponent {
  const TanStackFormSubscribe: AnySubscribeComponent = (props) => {
    return <Subscribe source={form.atom} {...props} />
  }

  TanStackFormSubscribe.displayName = 'TanStackForm.Subscribe'

  return TanStackFormSubscribe
}

type AnyFormGroupComponent = FunctionComponent<
  ReactFormGroupProps<any, any, any, any, any, any, any, any>
>

export function createFormGroupComponent(
  form: InternalReactFormApi,
): AnyFormGroupComponent {
  const TanStackFormGroup: AnyFormGroupComponent = (props) => {
    const groupRef =
      useRef<InternalFormGroupApi<any, any, any, any, any, any, any>>(null)

    if (!groupRef.current) {
      groupRef.current = attachReactFormGroupComponents(
        new InternalFormGroupApi({ ...props, form } as never),
        form,
      )
    }

    useIsomorphicLayoutEffect(() => {
      // Reconnect before child fields run their stuff. Otherwise,
      // Strict Mode breaks for them.
      const group = groupRef.current!
      group._attachToFieldTrie(group.name)
    }, [])

    useEffect(() => groupRef.current?.update({ ...props, form }))

    useEffect(() => {
      const group = groupRef.current!
      group.mount()
      return () => group._cleanup()
    }, [])

    return props.children(groupRef.current as never)
  }

  TanStackFormGroup.displayName = 'TanStackForm.FormGroup'

  return TanStackFormGroup
}

function attachReactFormGroupComponents(
  group: InternalFormGroupApi<any, any, any, any, any, any, any>,
  form: InternalReactFormApi,
) {
  type FormGroupComponents = InternalFormGroupApi<
    any,
    any,
    any,
    any,
    any,
    any,
    any
  > & {
    Field: FunctionComponent<any>
    ArrayField: FunctionComponent<any>
    Subscribe: FunctionComponent<any>
  }

  const resultGroup: FormGroupComponents = group as never
  const GroupField = createFieldComponent(form, 'field')
  const GroupArrayField = createArrayFieldComponent(form, 'field')

  resultGroup.Field = function Field(props) {
    return (
      <GroupField
        {...(group._getFormFieldOptions(props, (base, overrides) => ({
          ...base,
          ...overrides,
        })) as any)}
      />
    )
  }
  resultGroup.Field.displayName = 'TanStackForm.FormGroup.Field'

  resultGroup.ArrayField = function ArrayField(props) {
    return (
      <GroupArrayField
        {...(group._getFormFieldOptions(props, (base, overrides) => ({
          ...base,
          ...overrides,
        })) as any)}
      />
    )
  }
  resultGroup.ArrayField.displayName = 'TanStackForm.FormGroup.ArrayField'

  resultGroup.Subscribe = (props) => {
    return <Subscribe source={group.atom} {...props} />
  }
  resultGroup.Subscribe.displayName = 'TanStackForm.FormGroup.Subscribe'

  return resultGroup
}
