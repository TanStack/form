import type { AnyInternalFieldApi } from './FieldApi/FieldApi.lib'
import type { AnyInternalFormApi } from './FormApi/FormApi.lib'
import type { AnyInternalFormGroupApi } from './FormGroupApi/FormGroupApi.lib'
import type { FormApi } from './FormApi/FormApi.public'
import type { FieldUpdateOptions } from './types.public'

/** The type equivalent of `{ ...previous, ...next }` */
export type Merge<TPrevious, TNew> = Omit<TPrevious, keyof TNew> & TNew

export type Mutable<T> = { -readonly [K in keyof T]: T[K] }

/** Filters can read every array member, including fixed-length tuples. */
// Only unknown falls through both the non-nullish and nullish branches.
// This keeps FieldFilterValuesFn covariant in its read type.
export type FieldArray<T> =
  T extends NonNullable<unknown>
    ? Extract<T, ReadonlyArray<unknown>>
    : T extends null | undefined
      ? never
      : ReadonlyArray<unknown>

/** Array members that can change length, including types like [string, ...string[]]. */
export type VariableLengthArray<T> =
  T extends ReadonlyArray<unknown>
    ? number extends T['length']
      ? T
      : never
    : unknown extends T
      ? ReadonlyArray<unknown>
      : never

export type FormDataOf<TForm> = unknown extends TForm
  ? any
  : TForm extends FormApi<infer TFormData, any, any>
    ? TFormData
    : never

export type FormErrorTypesOf<TForm> = unknown extends TForm
  ? any
  : TForm extends FormApi<any, infer TFormError, any>
    ? TFormError
    : never

export type SubmitMetaOf<TForm> = unknown extends TForm
  ? any
  : TForm extends { handleSubmit: (meta?: infer TSubmitMeta) => unknown }
    ? TSubmitMeta
    : never

export interface InstanceOwners {
  field: AnyInternalFieldApi
  group: AnyInternalFormGroupApi
  form: AnyInternalFormApi
}

export type InstanceOwner = InstanceOwners[keyof InstanceOwners]

export interface FieldApiOverrideOptions {
  /**
   * @private
   * The field node to treat as the source for updates.
   * Intended to be a shorthand if the lookup has already been performed before. If omitted, the form will attempt its own lookup.
   */
  fieldApiOverride?: AnyInternalFieldApi | null
}

export interface InternalFieldUpdateOptions
  extends
    FieldUpdateOptions,
    FieldApiOverrideOptions,
    NotifyParentFieldsOptions {}

export interface NotifyParentFieldsOptions {
  /**
   * @private
   * Whether to walk up to parent fields to notify their listeners and apply blurred flags.
   * @default true
   */
  notifyParentFields?: boolean
}

export interface FieldEventOptions
  extends Required<FieldUpdateOptions>, Required<NotifyParentFieldsOptions> {}

export type ResolvedInternalFieldUpdateOptions =
  Required<InternalFieldUpdateOptions>
