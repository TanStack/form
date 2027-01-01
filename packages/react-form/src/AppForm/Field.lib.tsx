import React from 'react'
import { useField } from '../ReactForm/useField.lib'
import { useValueFieldSubscription } from '../ReactForm/fieldSubscriptions.lib'
import { createFieldBindings } from './fieldComponentBindings.lib'
import type { FieldComponentFactories } from './fieldComponentBindings.lib'
import type { AnyInternalFieldApi } from '@tanstack/form-core/internals'
import type { FunctionComponent } from 'react'
import type { ReactFormArrayFieldProps } from '../ReactForm/Components.public'
import type { InternalReactFormApi } from '../ReactForm/ReactFormApi.lib'

type AnyFieldComponent = FunctionComponent<
  ReactFormArrayFieldProps<
    any,
    any,
    any,
    any,
    never,
    any,
    any,
    Record<never, never>,
    any
  >
>

export function createFieldWithContext(
  form: InternalReactFormApi,
  factories: FieldComponentFactories,
  useFieldSubscription = useValueFieldSubscription,
): AnyFieldComponent {
  const TanStackFormField: AnyFieldComponent = (props): React.ReactElement => {
    const fieldApi = useField({ ...props, form })
    const [{ OwnerContext, handler }] = React.useState(() =>
      createFieldBindings(factories),
    )
    const fieldProxy = React.useMemo(
      () => new Proxy<AnyInternalFieldApi>(fieldApi, handler),
      [fieldApi, handler],
    )
    const field = useFieldSubscription(
      fieldApi,
      props.subscribeToMeta,
      fieldProxy,
    )

    return (
      // eslint-disable-next-line @eslint-react/no-context-provider -- Support React 18.
      <OwnerContext.Provider value={fieldApi}>
        {props.children(field)}
      </OwnerContext.Provider>
    )
  }

  TanStackFormField.displayName = 'TanStackForm.Field'

  return TanStackFormField
}
