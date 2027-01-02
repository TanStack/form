import { InternalFormGroupApi } from '@tanstack/form-core/internals'
import { createReactiveState } from '../reactiveState.lib.js'
import { withComponentProps } from '../utils.lib.js'
import type {
  FormApi,
  FormGroupApi,
  FormGroupOptions,
  FormGroupValidators,
  ScopedErrorTypes,
  ToFormGroupErrorTypes,
} from '@tanstack/form-core'
import type { AnyInternalFormApi } from '@tanstack/form-core/internals'

class InternalSvelteFormGroupApi<
  TGroupValue,
  TGroupValidators extends FormGroupValidators<any, TGroupValue, any>,
  TSubmitReturn,
> extends InternalFormGroupApi<
  any,
  any,
  TGroupValue,
  TGroupValidators,
  any,
  TSubmitReturn,
  any
> {
  private readonly reactiveState? = createReactiveState(this.store)

  override get state() {
    // The base constructor can read state before subclass fields initialize.
    return this.reactiveState ?? super.state
  }
}

export function createFormGroup<
  TFormData,
  TGroupName,
  TGroupValue,
  const TGroupValidators extends FormGroupValidators<
    TFormData,
    TGroupValue,
    NoInfer<TSubmitMeta>
  >,
  TFormError extends ScopedErrorTypes,
  TSubmitReturn = void,
  TSubmitMeta = undefined,
>(
  options: () => FormGroupOptions<
    TFormData,
    TGroupName,
    TGroupValue,
    TGroupValidators,
    TFormError,
    TSubmitReturn,
    TSubmitMeta
  >,
): FormGroupApi<
  TGroupValue,
  ToFormGroupErrorTypes<TGroupValidators, TSubmitReturn>,
  FormApi<TFormData, TFormError, TSubmitMeta>
> {
  const group = new InternalSvelteFormGroupApi(options())

  $effect.pre(() => {
    group.update(options())
  })
  $effect(() => {
    group.mount()
    return () => group._cleanup()
  })

  return group
}

export function attachGroupComponents(
  group: any,
  form: AnyInternalFormApi & Record<string, any>,
) {
  group.Field = (internals: any, props: any) =>
    form.Field(internals, group._getFormFieldOptions(props, withComponentProps))
  group.ArrayField = (internals: any, props: any) =>
    form.ArrayField(
      internals,
      group._getFormFieldOptions(props, withComponentProps),
    )
  return group
}
