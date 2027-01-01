import type { Merge } from '../types.lib'
import type { FormOptions } from './formOptions.public'
import type { Editable, InferUnion } from '../utils.public'

declare const omittedSubmitReturnSymbol: unique symbol

/** Distinguishes an omitted submit result from a handler that returns `void` or `unknown`. */
export interface OmittedSubmitReturn {
  readonly [omittedSubmitReturnSymbol]: true
}

export type FormOptionsSubmitReturn<TSubmitReturn> =
  TSubmitReturn extends OmittedSubmitReturn ? unknown : TSubmitReturn

/**
 * Leave both keys out so `useForm` can infer the submit result after a spread.
 * Check for `any` first because it also matches `OmittedSubmitReturn` and
 * would drop both keys for an existing handler.
 */
type OmittedSubmitKey<TSubmitReturn> = unknown extends TSubmitReturn
  ? never
  : TSubmitReturn extends OmittedSubmitReturn
    ? 'onSubmit' | 'serverState'
    : never

type InferredFormValidators<TValidators> = TValidators &
  (TValidators extends ReadonlyArray<unknown> ? unknown : [])

/**
 * Reapplying the validator constraints when spreading `formOptions` into
 * `useForm` can widen a validator's output from `number` to `any`.
 *
 * ```ts
 * const options = formOptions({
 *   defaultValues: { name: '' },
 *   validators: [{ run: (ctx) => ctx.createOutput(ctx.value.name.length) }],
 * })
 *
 * useForm({
 *   ...options,
 *   onSubmit: ({ validatorOutputs }) => {
 *     validatorOutputs[0] // number, otherwise any
 *   },
 * })
 * ```
 */
export type InferredFormOptions<
  TFormData,
  TValidators,
  TSubmitReturn,
  TPayload,
  TSubmitMeta = undefined,
> = Omit<
  FormOptions<
    TFormData,
    [],
    TValidators,
    FormOptionsSubmitReturn<TSubmitReturn>,
    TPayload,
    TSubmitMeta
  >,
  'validators' | OmittedSubmitKey<TSubmitReturn>
> & {
  validators?: NoInfer<InferredFormValidators<TValidators>>
}

/**
 * Infer `defaultValues` separately so callbacks see which fields can start
 * empty. If the schema requires a string, omitting the field gives
 * `string | undefined` and defaulting it to `null` gives `string | null`.
 */
export type LooseSchemaFormOptions<
  TSchemaInput,
  TFormData extends Editable<TSchemaInput>,
  TValidatorConfig extends unknown[],
  TValidators,
  TSubmitReturn,
  TSubmitMeta = undefined,
> = Merge<
  FormOptions<
    InferUnion<TFormData, TSchemaInput>,
    TValidatorConfig,
    TValidators,
    TSubmitReturn,
    unknown,
    TSubmitMeta
  >,
  {
    defaultValues: TFormData
  }
>
