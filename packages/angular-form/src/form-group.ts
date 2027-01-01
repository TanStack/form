import {
  ChangeDetectorRef,
  Directive,
  effect,
  inject,
  input,
} from '@angular/core'
import { InternalFormGroupApi } from '@tanstack/form-core/internals'
import type {
  DeepKeys,
  DeepValue,
  FormApi,
  FormGroupListener,
  FormGroupOnSubmitInvalidFn,
  FormGroupSubmitFn,
  FormGroupValidators,
  ScopedErrorTypes,
  ToFormGroupErrorTypes,
} from '@tanstack/form-core'

@Directive({
  selector: '[tanstackFormGroup]',
  standalone: true,
  exportAs: 'formGroup',
})
export class TanStackFormGroup<
  TFormData,
  const TGroupName extends DeepKeys<TFormData>,
  TGroupValue extends DeepValue<TFormData, TGroupName>,
  const TGroupValidators extends FormGroupValidators<
    TFormData,
    TGroupValue,
    NoInfer<TSubmitMeta>
  >,
  TFormError extends ScopedErrorTypes,
  TSubmitReturn = void,
  TSubmitMeta = undefined,
> {
  tanstackFormGroup =
    input.required<FormApi<TFormData, TFormError, TSubmitMeta>>()
  name = input.required<TGroupName>()
  listeners =
    input<
      Array<
        FormGroupListener<
          TFormData,
          TGroupValue,
          NoInfer<ToFormGroupErrorTypes<TGroupValidators, TSubmitReturn>>,
          TFormError,
          NoInfer<TSubmitMeta>
        >
      >
    >()
  validators = input<NoInfer<TGroupValidators>>()
  onSubmit =
    input<
      FormGroupSubmitFn<
        TFormData,
        TGroupValue,
        TGroupValidators,
        TFormError,
        TSubmitReturn,
        NoInfer<TSubmitMeta>
      >
    >()
  onSubmitInvalid =
    input<
      FormGroupOnSubmitInvalidFn<
        TFormData,
        TGroupValue,
        NoInfer<ToFormGroupErrorTypes<TGroupValidators, TSubmitReturn>>,
        TFormError,
        NoInfer<TSubmitMeta>
      >
    >()

  private readonly changeDetector = inject(ChangeDetectorRef)
  private group: InternalFormGroupApi<
    TFormData,
    TGroupName,
    TGroupValue,
    TGroupValidators,
    TFormError,
    TSubmitReturn,
    TSubmitMeta
  > | null = null

  private getOptions() {
    return {
      form: this.tanstackFormGroup(),
      name: this.name(),
      validators: this.validators(),
      listeners: this.listeners(),
      onSubmit: this.onSubmit(),
      onSubmitInvalid: this.onSubmitInvalid(),
    }
  }

  get api() {
    if (!this.group) {
      this.group = new InternalFormGroupApi(this.getOptions() as never)
    }
    return this.group
  }

  constructor() {
    effect(() => this.api.update(this.getOptions() as never))

    effect((onCleanup) => {
      const group = this.api
      group.mount()
      onCleanup(() => group._cleanup())
    })

    effect((onCleanup) => {
      const subscription = this.api.store.subscribe(() => {
        this.changeDetector.markForCheck()
      })
      onCleanup(() => subscription.unsubscribe())
    })
  }
}
