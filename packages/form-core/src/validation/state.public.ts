import type {
  FieldErrorTarget,
  ValidationErrorMap,
  ValidationIssue,
  ValidationSuccess,
} from './results/results.public'
import type {
  StandardSchemaV1,
  StandardSchemaV1Issue,
} from './results/standardSchema.public'
import type { OnSubmitError } from '../FormApi/formSubmit.public'
import type {
  FieldValidators,
  FormGroupValidators,
} from '../pipeline/validation/validation.public'

// ============================
// Error state

export interface ScopedErrorTypes<
  out TSelfError = ValidationIssue,
  out TSubfieldsError = ValidationIssue,
> {
  readonly selfError: TSelfError
  readonly subfieldError: TSubfieldsError
}

type ErrorTarget = 'self' | 'subfield'

type NormalizeFailure<TError> = unknown extends TError
  ? ValidationIssue
  : TError extends ValidationSuccess
    ? never
    : TError extends ReadonlyArray<infer TItem>
      ? NormalizeFailure<TItem>
      : TError extends string
        ? ValidationIssue
        : TError extends ValidationIssue
          ? TError
          : never

type GetDirectError<
  TError,
  TTarget extends ErrorTarget,
> = TTarget extends 'self' ? TError : never

type GetMappedResultError<
  TResult extends { fields: unknown },
  TTarget extends ErrorTarget,
> = TTarget extends 'self'
  ? TResult extends { form?: infer TFormError }
    ? NormalizeFailure<TFormError>
    : never
  : NormalizeFailure<TResult['fields'][keyof TResult['fields']]>

type GetFailureResultError<
  TResult,
  TTarget extends ErrorTarget,
> = TResult extends ValidationIssue
  ? GetDirectError<TResult, TTarget>
  : TResult extends { fields: unknown }
    ? GetMappedResultError<TResult, TTarget>
    : GetDirectError<NormalizeFailure<TResult>, TTarget>

type GetResultError<
  TResult,
  TTarget extends ErrorTarget,
> = unknown extends TResult
  ? ValidationIssue
  : TResult extends ValidationSuccess
    ? never
    : GetFailureResultError<TResult, TTarget>

type GetRunnerError<TRun, TTarget extends ErrorTarget> = unknown extends TRun
  ? ValidationIssue
  : TRun extends StandardSchemaV1<any, any>
    ? StandardSchemaV1Issue
    : TRun extends (...args: any) => infer TResult
      ? GetResultError<Awaited<TResult>, TTarget>
      : never

type ResolveFieldErrorTarget<TTarget> =
  | Extract<TTarget, FieldErrorTarget>
  // If optional or omitted, 'field' is still a valid candidate
  | (undefined extends TTarget ? 'field' : never)

type GetFieldErrorTarget<TValidator> =
  'fieldErrorTarget' extends keyof TValidator
    ? ResolveFieldErrorTarget<TValidator['fieldErrorTarget']>
    : 'field'

type GetSelfErrorTarget<TValidator> = Extract<
  GetFieldErrorTarget<TValidator>,
  'self' | 'field-and-self'
>

type RouteValidatorSelfError<TValidator, TSelfError, TSubfieldError> =
  GetSelfErrorTarget<TValidator> extends never
    ? TSelfError
    : TSelfError | TSubfieldError

type RouteValidatorError<
  TValidator,
  TTarget extends ErrorTarget,
  TSelfError,
  TSubfieldError,
> = TTarget extends 'self'
  ? RouteValidatorSelfError<TValidator, TSelfError, TSubfieldError>
  : Extract<
        GetFieldErrorTarget<TValidator>,
        'field' | 'field-and-self'
      > extends never
    ? never
    : TSubfieldError

type GetValidatorError<
  TValidator,
  TTarget extends ErrorTarget,
> = unknown extends TValidator
  ? ValidationIssue
  : TValidator extends { run: infer TRun }
    ? RouteValidatorError<
        TValidator,
        TTarget,
        GetRunnerError<TRun, 'self'>,
        GetRunnerError<TRun, 'subfield'>
      >
    : never

type GetValidatorsError<TValidators, TTarget extends ErrorTarget> =
  // Unlike unknown (omitted validators), an explicit any keeps basic errors.
  0 extends 1 & TValidators
    ? ValidationIssue
    : TValidators extends ReadonlyArray<unknown>
      ? GetValidatorError<TValidators[number], TTarget>
      : never

type GetSubmitError<TSubmitReturn, TTarget extends ErrorTarget> =
  Awaited<TSubmitReturn> extends infer TResult
    ? unknown extends TResult
      ? ValidationIssue
      : TResult extends OnSubmitError<infer TError>
        ? GetResultError<TError, TTarget>
        : never
    : never

type GetSelfErrors<TValidators, TSubmitReturn> =
  | GetValidatorsError<TValidators, 'self'>
  | GetSubmitError<TSubmitReturn, 'self'>

type GetSubfieldErrors<TValidators, TSubmitReturn> =
  | GetValidatorsError<TValidators, 'subfield'>
  | GetSubmitError<TSubmitReturn, 'subfield'>

export type GetFormErrorTypes<TValidators, TSubmitReturn> = ScopedErrorTypes<
  GetSelfErrors<TValidators, TSubmitReturn>,
  GetSubfieldErrors<TValidators, TSubmitReturn>
>

// Shared form types must accept submission handlers supplied later, so
// leave the types open when onSubmit is omitted.
export type GetSharedFormErrorTypes<TValidators, TSubmitReturn> =
  unknown extends TSubmitReturn
    ? any
    : GetFormErrorTypes<TValidators, TSubmitReturn>

type NormalizeValidationResult<TResult> = NormalizeValidationError<
  Exclude<TResult, ValidationSuccess>
>

type NormalizeValidationError<TError> =
  TError extends ReadonlyArray<infer TItem>
    ? NormalizeValidationError<TItem>
    : TError extends string
      ? ValidationIssue
      : TError extends ValidationIssue
        ? TError
        : ValidationIssue

type ExtractErrorMap<
  TResult,
  TTarget extends ErrorTarget,
> = TResult extends ValidationIssue
  ? GetDirectError<NormalizeValidationResult<TResult>, TTarget>
  : TResult extends ValidationErrorMap<any, any, any>
    ? TTarget extends 'self'
      ? TResult extends { form?: infer TError }
        ? NormalizeValidationResult<TError>
        : never
      : TResult extends { fields: infer TFields }
        ? NormalizeValidationResult<TFields[keyof TFields]>
        : never
    : GetDirectError<NormalizeValidationResult<TResult>, TTarget>

type ExtractSubmitValidationError<TSubmitReturn> =
  Awaited<TSubmitReturn> extends infer TResolved
    ? TResolved extends OnSubmitError<infer TError>
      ? TError
      : never
    : never

type ParseSubmitFormError<TSubmitReturn> = ExtractErrorMap<
  ExtractSubmitValidationError<TSubmitReturn>,
  'self'
>

type ParseSubmitFieldError<TSubmitReturn> = ExtractErrorMap<
  ExtractSubmitValidationError<TSubmitReturn>,
  'subfield'
>

type ExtractSubmitFormError<TSubmitReturn> = unknown extends TSubmitReturn
  ? ValidationIssue
  : ParseSubmitFormError<TSubmitReturn>

type ExtractSubmitFieldError<TSubmitReturn> = unknown extends TSubmitReturn
  ? ValidationIssue
  : ParseSubmitFieldError<TSubmitReturn>

export type ExtractSubfieldError<TError extends ScopedErrorTypes> =
  unknown extends TError['subfieldError'] ? never : TError['subfieldError']

export type ResolvedFieldError<TFieldError> = unknown extends TFieldError
  ? ValidationIssue
  : TFieldError

/**
 * A field's error array, with string messages normalized to issue objects.
 *
 * @typeParam TFieldError - Library-managed. Do not specify explicitly.
 */
export type FieldErrors<TFieldError> = Array<ResolvedFieldError<TFieldError>>

type TryGetRunnerError<TRun, TTarget extends ErrorTarget> =
  TRun extends StandardSchemaV1<any, any>
    ? StandardSchemaV1Issue
    : TRun extends (...args: any) => infer TReturn
      ? ExtractErrorMap<Awaited<TReturn>, TTarget>
      : never

type TryGetValidatorError<
  TValidator,
  TTarget extends ErrorTarget,
> = TValidator extends { readonly run: infer TRun }
  ? RouteValidatorError<
      TValidator,
      TTarget,
      TryGetRunnerError<TRun, 'self'>,
      TryGetRunnerError<TRun, 'subfield'>
    >
  : never

type ExtractValidatorSelfError<
  TValidators extends ReadonlyArray<unknown>,
  TBroadValidators extends ReadonlyArray<unknown>,
> = unknown extends TValidators
  ? never
  : TBroadValidators extends TValidators
    ? never
    : TryGetValidatorError<TValidators[number], 'self'>

type ExtractValidatorSubfieldError<
  TValidators extends ReadonlyArray<unknown>,
  TBroadValidators extends ReadonlyArray<unknown>,
> = unknown extends TValidators
  ? never
  : TBroadValidators extends TValidators
    ? never
    : TryGetValidatorError<TValidators[number], 'subfield'>

type GetValidatorSelfErrors<
  TValidators extends ReadonlyArray<unknown>,
  TBroadValidators extends ReadonlyArray<unknown>,
  TSubmitReturn,
> =
  | ExtractValidatorSelfError<TValidators, TBroadValidators>
  | ExtractSubmitFormError<TSubmitReturn>

type GetValidatorSubfieldErrors<
  TValidators extends ReadonlyArray<unknown>,
  TBroadValidators extends ReadonlyArray<unknown>,
  TSubmitReturn,
> =
  | ExtractValidatorSubfieldError<TValidators, TBroadValidators>
  | ExtractSubmitFieldError<TSubmitReturn>

type ToValidatorErrorTypes<
  TValidators extends ReadonlyArray<unknown>,
  TBroadValidators extends ReadonlyArray<unknown>,
  TSubmitReturn,
> = ScopedErrorTypes<
  GetValidatorSelfErrors<TValidators, TBroadValidators, TSubmitReturn>,
  GetValidatorSubfieldErrors<TValidators, TBroadValidators, TSubmitReturn>
>

/**
 * Infers group and routed field issue types from group validators.
 *
 * @typeParam TGroupValidators - Library-managed. Do not specify explicitly.
 */
export type ToFormGroupErrorTypes<
  TGroupValidators extends FormGroupValidators<any, any, any>,
  TSubmitReturn,
> = ToValidatorErrorTypes<
  TGroupValidators,
  FormGroupValidators<any, any, any>,
  TSubmitReturn
>

export type FallbackToValidationIssue<TError> = [TError] extends [never]
  ? ValidationIssue
  : TError

/**
 * Combines a field's own issue types with errors routed from its group and form.
 *
 * Falls back to `ValidationIssue` when no specific error type is inferred.
 *
 * @typeParam TFieldValidators - Library-managed. Do not specify explicitly.
 * @typeParam TInheritedFieldError - Library-managed. Do not specify explicitly.
 */
export type ToFieldError<
  TFieldValidators extends FieldValidators<any, any, any, any>,
  TInheritedFieldError,
> = FallbackToValidationIssue<
  | ExtractValidatorSelfError<
      TFieldValidators,
      FieldValidators<any, any, any, any>
    >
  | TInheritedFieldError
>
