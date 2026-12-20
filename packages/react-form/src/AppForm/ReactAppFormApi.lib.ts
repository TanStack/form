import { InternalFieldApi } from '@tanstack/form-core/internals'
import { useArrayFieldSubscription } from '../ReactForm/fieldSubscriptions.lib'
import { InternalReactFormApi } from '../ReactForm/ReactFormApi.lib'
import { defineLazyInstanceProp } from '../utils.lib'
import {
  createFieldWithContext,
  createFormGroupWithContext,
} from './Components.lib'
import { bindFormComponent } from './helpers/helperFactories.lib'
import type {
  AnyFormOptions,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'
import type {
  AnyReactFormComponentMap,
  ReactComponentTree,
} from './componentMap.public'

type AppFormFn = (
  options: AnyFormOptions & { fieldComponents?: ReactComponentTree },
  defaultOptions?: TanStackFormDefaultOptions,
) => InternalReactFormApi

// Each inherited scope adds something:
//
// InternalFormApi
//   ↑
// InternalReactFormApi       InternalFieldApi
//   ↑                          ↑
// InternalReactAppFormApi    InternalReactAppFieldApi   per createFormHook call
//   ↑                          ↑
// LocalFormApi               LocalFieldApi              per form with fieldComponents
//
// LocalFieldApi keeps options.fieldComponents specific to one form.
// LocalFormApi overrides _FieldApi so mount validation can use LocalFieldApi
// even while the core form constructor is running.
export function createAppFormFactory({
  formComponents = {},
  fieldComponents = {},
}: Partial<AnyReactFormComponentMap>): AppFormFn {
  const InternalReactAppFieldApi = extendFieldApi(
    InternalFieldApi,
    fieldComponents,
  )

  class BaseAppForm extends InternalReactFormApi {
    override get _FieldApi() {
      return InternalReactAppFieldApi
    }

    constructor(
      options: AnyFormOptions,
      defaultOptions?: TanStackFormDefaultOptions,
    ) {
      super(options, defaultOptions)

      const field = createFieldWithContext(this, 'field')
      const arrayField = createFieldWithContext(
        this,
        'field',
        useArrayFieldSubscription,
      )
      const groupField = createFieldWithContext(this, 'field')
      const groupArrayField = createFieldWithContext(
        this,
        'field',
        useArrayFieldSubscription,
      )
      arrayField.displayName = 'TanStackForm.ArrayField'
      groupArrayField.displayName = 'TanStackForm.ArrayField'

      this.Field = field as BaseAppForm['Field']
      this.ArrayField = arrayField as BaseAppForm['ArrayField']
      this.FormGroup = createFormGroupWithContext(
        this,
        groupField,
        groupArrayField,
      ) as BaseAppForm['FormGroup']
    }
  }

  for (const [name, component] of Object.entries(formComponents)) {
    defineLazyInstanceProp(BaseAppForm.prototype, name, (instance) =>
      bindFormComponent(component, instance, name),
    )
  }

  return (options, defaultOptions) => {
    if (options.fieldComponents === undefined) {
      return new BaseAppForm(options, defaultOptions)
    }

    const LocalFieldApi = extendFieldApi(
      InternalReactAppFieldApi,
      options.fieldComponents,
    )

    class LocalFormApi extends BaseAppForm {
      override get _FieldApi() {
        return LocalFieldApi
      }
    }

    return new LocalFormApi(options, defaultOptions)
  }
}

function extendFieldApi(
  BaseFieldApi: typeof InternalFieldApi,
  fieldComponents: ReactComponentTree,
): typeof InternalFieldApi {
  class InternalReactAppFieldApi extends BaseFieldApi<any, any, any> {}

  Object.assign(InternalReactAppFieldApi.prototype, fieldComponents)

  return InternalReactAppFieldApi as typeof InternalFieldApi
}
