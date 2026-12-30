import React from 'react'

import { InternalFormGroupApi } from '@tanstack/form-core/internals'
import { useField } from '../ReactForm/useField.lib'
import { useValueFieldSubscription } from '../ReactForm/fieldSubscriptions.lib'
import { Subscribe } from '../Subscribe.public'
import { FieldContext } from './contexts.lib'
import type {
  AnyInternalFieldApi,
  FieldOptionsScope,
} from '@tanstack/form-core/internals'
import type { FunctionComponent } from 'react'
import type {
  ReactFormArrayFieldProps,
  ReactFormGroupProps,
} from '../ReactForm/Components.public'
import type { InternalReactFormApi } from '../ReactForm/ReactFormApi.lib'

type AnyFieldComponent = FunctionComponent<
  ReactFormArrayFieldProps<any, any, any, any, never, any, any, any, any>
>

export function createFieldWithContext(
  form: InternalReactFormApi,
  scope: FieldOptionsScope,
  useFieldSubscription: (
    fieldApi: AnyInternalFieldApi,
    subscribeToMeta?: boolean,
  ) => AnyInternalFieldApi = useValueFieldSubscription,
) {
  const TanStackFormField: AnyFieldComponent = (props) => {
    const fieldApi = useField({ ...props, form }, scope)
    const field = useFieldSubscription(fieldApi, props.subscribeToMeta)

    return (
      // eslint-disable-next-line @eslint-react/no-context-provider
      <FieldContext.Provider value={field}>
        {props.children(field) as never}
      </FieldContext.Provider>
    )
  }

  TanStackFormField.displayName = 'TanStackForm.Field'

  return TanStackFormField
}

type AnyFormGroupComponent = FunctionComponent<
  ReactFormGroupProps<any, any, any, any, any, any, any, any>
>

export function createFormGroupWithContext(
  form: InternalReactFormApi,
  groupField: FunctionComponent<any>,
  groupArrayField: FunctionComponent<any>,
): AnyFormGroupComponent {
  const TanStackFormGroup: AnyFormGroupComponent = (props) => {
    const groupRef =
      React.useRef<InternalFormGroupApi<any, any, any, any, any, any, any>>(
        null,
      )

    if (!groupRef.current) {
      groupRef.current = attachAppFormGroupComponents(
        new InternalFormGroupApi({ ...props, form } as never),
        groupField,
        groupArrayField,
      )
    }

    React.useEffect(() => groupRef.current?.update({ ...props, form }))

    React.useEffect(() => {
      const group = groupRef.current!
      group.mount()
      return () => group._cleanup()
    }, [])

    return props.children(groupRef.current as never)
  }

  TanStackFormGroup.displayName = 'TanStackForm.FormGroup'

  return TanStackFormGroup
}

function attachAppFormGroupComponents(
  group: InternalFormGroupApi<any, any, any, any, any, any, any>,
  groupField: FunctionComponent<any>,
  groupArrayField: FunctionComponent<any>,
) {
  type GroupWithComponents = InternalFormGroupApi<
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

  const resultGroup: GroupWithComponents = group as never
  const GroupField = groupField
  const GroupArrayField = groupArrayField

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
    return <Subscribe source={group.store} {...props} />
  }
  resultGroup.Subscribe.displayName = 'TanStackForm.FormGroup.Subscribe'

  return resultGroup
}
