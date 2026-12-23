import {
  InternalFieldApi,
  defineLazyInstanceProp,
} from '@tanstack/form-core/internals'
import { InternalSvelteFormApi } from '../createForm.svelte.js'
import { bindFormComponent } from './helperFactories.lib.js'
import type {
  AnyFormOptions,
  TanStackFormDefaultOptions,
} from '@tanstack/form-core'
import type {
  SvelteComponentTree,
  SvelteFormComponents,
} from './componentMap.public.js'

interface AnyCreateFormHookOptions {
  formComponents?: SvelteFormComponents
  fieldComponents?: SvelteComponentTree
  defaultOptions?: TanStackFormDefaultOptions
}

// InternalFormApi
//   ↑
// InternalSvelteFormApi    InternalFieldApi
//   ↑                        ↑
// AppFormApi               AppFieldApi        per createFormHook call
//   ↑                        ↑
// LocalFormApi             LocalFieldApi      per form with fieldComponents
//
// LocalFieldApi keeps options.fieldComponents specific to one form.
// LocalFormApi overrides _FieldApi so mount validation can use LocalFieldApi
// even while the core form constructor is running.
export function createAppFormInitializer({
  formComponents = {},
  fieldComponents = {},
  defaultOptions,
}: AnyCreateFormHookOptions): (
  options: AnyFormOptions & { fieldComponents?: SvelteComponentTree },
) => InternalSvelteFormApi {
  const AppFieldApi = extendFieldApi(InternalFieldApi, fieldComponents)

  class AppFormApi extends InternalSvelteFormApi {
    override get _FieldApi() {
      return AppFieldApi
    }
  }

  for (const [name, component] of Object.entries(formComponents)) {
    defineLazyInstanceProp(AppFormApi.prototype, name, (instance) =>
      bindFormComponent(component, instance),
    )
  }

  return (options) => {
    if (options.fieldComponents === undefined) {
      return new AppFormApi(options, defaultOptions)
    }

    const LocalFieldApi = extendFieldApi(AppFieldApi, options.fieldComponents)

    class LocalFormApi extends AppFormApi {
      override get _FieldApi() {
        return LocalFieldApi
      }
    }

    return new LocalFormApi(options, defaultOptions)
  }
}

function extendFieldApi(
  BaseFieldApi: typeof InternalFieldApi,
  fieldComponents: SvelteComponentTree,
): typeof InternalFieldApi {
  class AppFieldApi extends BaseFieldApi<any, any, any> {}

  Object.assign(AppFieldApi.prototype, fieldComponents)
  return AppFieldApi as typeof InternalFieldApi
}
