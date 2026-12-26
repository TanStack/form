import React from 'react'
import { InternalFormGroupApi } from '@tanstack/form-core/internals'
import { Subscribe } from '../Subscribe.public'
import type { FunctionComponent } from 'react'
import type { ReactFormGroupProps } from '../ReactForm/Components.public'
import type { InternalReactFormApi } from '../ReactForm/ReactFormApi.lib'

type AnyFormGroupComponent = FunctionComponent<
  ReactFormGroupProps<any, any, any, any, any, any, any, any>
>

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

function attachAppFormGroupComponents(
  group: InternalFormGroupApi<any, any, any, any, any, any, any>,
  groupField: FunctionComponent<any>,
  groupArrayField: FunctionComponent<any>,
): GroupWithComponents {
  const resultGroup: GroupWithComponents = group as never
  const GroupField = groupField
  const GroupArrayField = groupArrayField

  resultGroup.Field = function Field(props): React.ReactElement {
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

  resultGroup.ArrayField = function ArrayField(props): React.ReactElement {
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

  resultGroup.Subscribe = (props): React.ReactElement => {
    return <Subscribe source={group.store} {...props} />
  }
  resultGroup.Subscribe.displayName = 'TanStackForm.FormGroup.Subscribe'

  return resultGroup
}

export function createFormGroupWithContext(
  form: InternalReactFormApi,
  groupField: FunctionComponent<any>,
  groupArrayField: FunctionComponent<any>,
): AnyFormGroupComponent {
  const TanStackFormGroup: AnyFormGroupComponent = (props): React.ReactNode => {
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
