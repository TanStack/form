import type { FormApi } from '@tanstack/form-core'
import type { InternalFormGroupApi } from '@tanstack/form-core/internals'
import type { AngularFieldSource } from './tanstack-field'

export type AngularParentFormData<TSource extends AngularFieldSource> =
  TSource extends InternalFormGroupApi<
    infer TFormData,
    any,
    any,
    any,
    any,
    any,
    any
  >
    ? TFormData
    : TSource extends FormApi<infer TFormData, any, any>
      ? TFormData
      : never

export type AngularSourceSubmitMeta<TSource extends AngularFieldSource> =
  TSource extends FormApi<any, any, infer TSubmitMeta>
    ? TSubmitMeta
    : TSource extends InternalFormGroupApi<
          any,
          any,
          any,
          any,
          any,
          any,
          infer TSubmitMeta
        >
      ? TSubmitMeta
      : never
