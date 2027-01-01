import { defineLazyInstanceProp } from '@tanstack/form-core/internals'
import { useArrayFieldSubscription } from '../ReactForm/fieldSubscriptions.lib'
import { InternalReactFormApi } from '../ReactForm/ReactFormApi.lib'
import { createFieldWithContext } from './Field.lib'
import { createFormGroupWithContext } from './FormGroup.lib'
import { createFieldComponentFactories } from './fieldComponentBindings.lib'
import { namespaceSymbol } from './helpers/fieldComponent.lib'
import { bindFormComponent } from './helpers/helperFactories.lib'
import type {
  AnyFormOptions,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'
import type {
  ReactComponentTree,
  ReactFormComponentMap,
} from './componentMap.public'

type AppFormOptions = AnyFormOptions & { fieldComponents?: ReactComponentTree }

type AppFormFn = (
  options: AppFormOptions,
  defaultOptions?: TanStackFormDefaultOptions,
) => InternalReactFormApi

function bindFormEntry(
  component: ReactComponentTree[string],
  form: InternalReactFormApi,
  name: string,
): object {
  if (!(namespaceSymbol in component))
    return bindFormComponent(component, form, name)

  const namespace = { [namespaceSymbol]: true }
  for (const [key, child] of Object.entries(component)) {
    defineLazyInstanceProp(namespace, key, () =>
      bindFormEntry(child as never, form, key),
    )
  }
  return namespace
}

export function createAppFormFactory({
  formComponents = {},
  fieldComponents,
}: Partial<
  ReactFormComponentMap<ReactComponentTree, ReactComponentTree>
>): AppFormFn {
  const sharedFactories = createFieldComponentFactories(fieldComponents)

  class BaseAppForm extends InternalReactFormApi {
    constructor(
      options: AppFormOptions,
      defaultOptions?: TanStackFormDefaultOptions,
    ) {
      super(options, defaultOptions)

      const factories = createFieldComponentFactories(
        options.fieldComponents,
        sharedFactories,
      )

      if (factories.size === 0) return

      const field = createFieldWithContext(this, factories)
      const arrayField = createFieldWithContext(
        this,
        factories,
        useArrayFieldSubscription,
      )
      arrayField.displayName = 'TanStackForm.ArrayField'

      this.Field = field as BaseAppForm['Field']
      this.ArrayField = arrayField as BaseAppForm['ArrayField']
      this.FormGroup = createFormGroupWithContext(
        this,
        field,
        arrayField,
      ) as BaseAppForm['FormGroup']
    }
  }

  for (const [name, component] of Object.entries(formComponents)) {
    defineLazyInstanceProp(BaseAppForm.prototype, name, (instance) =>
      bindFormEntry(component, instance, name),
    )
  }

  return (options, defaultOptions) => new BaseAppForm(options, defaultOptions)
}
