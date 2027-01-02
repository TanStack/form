import type { FormOptions } from './FormApi/formOptions.public'
import type { FieldApiOptions } from './FieldApi/FieldApi.public'
import type {
  FieldValidators,
  FormGroupValidators,
} from './pipeline/validation/validation.public'
import type { ScopedErrorTypes } from './validation/state.public'
import type { FormGroupOptions } from './FormGroupApi/FormGroupApi.public'

/**
 * Controls how a default function or array combines with the corresponding
 * local value.
 *
 * - `'replaceDefault'`: Uses the local option when present, including `undefined`.
 * - `'defaultFirst'`: Places default array items first or calls the default
 *   function first.
 * - `'localFirst'`: Places local array items first or calls the local function
 *   first.
 * - Omitting the local option keeps the default.
 * - With `'defaultFirst'` or `'localFirst'`, local `undefined` keeps the default.
 */
export type DefaultOptionBehavior =
  'replaceDefault' | 'defaultFirst' | 'localFirst'

/**
 * Pairs a default function or array with an explicit rule for combining it
 * with the corresponding local value.
 *
 * An omitted local option uses `value`. Explicit local `undefined` clears the
 * default with `'replaceDefault'` and keeps it with the other behaviors.
 *
 * @typeParam T - Library-managed. Do not specify explicitly.
 */
export interface DefaultOptionConfig<TValue> {
  /**
   * The default function or array used when the local option is omitted.
   *
   * When the local option is present, `behaviour` controls replacement or
   * composition, including how explicit local `undefined` is handled.
   */
  value: TValue
  /**
   * Selects replacement or the order in which default and local options combine.
   *
   * - `'replaceDefault'`: Uses only the present local option, including `undefined`.
   * - `'defaultFirst'`: Places default array items first or awaits the default
   *   function before calling the local function.
   * - `'localFirst'`: Places local array items first or awaits the local
   *   function before calling the default function.
   * - Omitting the local option keeps the default.
   * - With `'defaultFirst'` or `'localFirst'`, local `undefined` keeps the default.
   */
  behaviour: DefaultOptionBehavior
}

/**
 * Accepts a default function or array directly, or wrapped with a rule for
 * combining it with the local value.
 *
 * - A bare value uses `'replaceDefault'` behavior.
 * - A {@link DefaultOptionConfig} wrapper requires an explicit `behaviour`.
 * - Omitting the local option keeps the default.
 * - Explicit local `undefined` clears the default with `'replaceDefault'` and
 *   keeps it with the other behaviors.
 *
 * @typeParam T - Library-managed. Do not specify explicitly.
 */
export type ComposableDefault<TValue> = TValue | DefaultOptionConfig<TValue>

type ComposeOptions<TOptions, TKeys extends keyof TOptions> = {
  [K in keyof TOptions]: K extends TKeys
    ? ComposableDefault<TOptions[K]>
    : TOptions[K]
}

/**
 * Define reusable form options.
 * - Supports `errorVisibility`, `listeners`, and `onSubmitInvalid`.
 * - The `listeners` array and `onSubmitInvalid` function accept a
 *   {@link DefaultOptionConfig} wrapper to combine default and local values.
 *
 * Form values passed to these functions are typed as `unknown`. Put behavior
 * that needs specific form value types in the local form options.
 */
export type DefaultFormOptions = ComposeOptions<
  Pick<
    FormOptions<unknown, [], unknown, void, unknown, unknown>,
    'errorVisibility' | 'listeners' | 'onSubmitInvalid'
  >,
  'listeners' | 'onSubmitInvalid'
>

/**
 * Define reusable field options.
 *
 * - Supports `errorVisibility` and `listeners`.
 * - The `listeners` array accepts a {@link DefaultOptionConfig} wrapper to
 *   combine default and local values.
 *
 * Form and field values passed to these functions are typed as `unknown`.
 * Put behavior that needs specific value types in the local field options.
 */
export type DefaultFieldOptions = ComposeOptions<
  Pick<
    FieldApiOptions<
      unknown,
      string,
      unknown,
      FieldValidators<unknown, unknown, unknown, unknown>,
      never,
      unknown,
      ScopedErrorTypes,
      unknown
    >,
    'errorVisibility' | 'listeners'
  >,
  'listeners'
>

/**
 * Define reusable form group options.
 *
 * Only `onSubmitInvalid` is supported. A local function replaces a bare default
 * function. Use a {@link DefaultOptionConfig} wrapper to call both functions
 * in the selected order.
 *
 * Form and group values passed to these functions are typed as `unknown`.
 * Put behavior that needs specific value types in the local form-group options.
 */
export type DefaultFormGroupOptions = ComposeOptions<
  Pick<
    FormGroupOptions<
      unknown,
      string,
      unknown,
      FormGroupValidators<unknown, unknown, unknown>,
      ScopedErrorTypes,
      void,
      unknown
    >,
    'onSubmitInvalid'
  >,
  'onSubmitInvalid'
>

/**
 * Collects reusable behavior for a form, its rendered fields, and its form groups.
 *
 * Each API resolves its local options against the corresponding entry.
 * Defaults do not affect form, field, or group value inference.
 *
 * @example
 * ```ts
 * defaultOptions: {
 *   forms: {
 *     errorVisibility: ({ fieldState }) => fieldState.meta.isBlurred,
 *   },
 *   fields: {
 *     listeners: {
 *       value: [
 *         {
 *           triggers: ['blur'],
 *           run: ({ fieldApi }) => reportFieldBlur(fieldApi.name),
 *         },
 *       ],
 *       behaviour: 'defaultFirst',
 *     },
 *   },
 *   formGroups: {
 *     onSubmitInvalid: {
 *       value: ({ groupApi }) => reportInvalidGroup(groupApi.name),
 *       behaviour: 'localFirst',
 *     },
 *   },
 * }
 * ```
 */
export interface TanStackFormDefaultOptions {
  /**
   * Define reusable form options.
   * - Supports `errorVisibility`, `listeners`, and `onSubmitInvalid`.
   * - The `listeners` array and `onSubmitInvalid` function accept a
   *   {@link DefaultOptionConfig} wrapper to combine default and local values.
   *
   * Form values passed to these functions are typed as `unknown`. Put behavior
   * that needs specific form value types in the local form options.
   */
  forms?: DefaultFormOptions
  /**
   * Define reusable field options.
   *
   * - Supports `errorVisibility` and `listeners`.
   * - The `listeners` array accepts a {@link DefaultOptionConfig} wrapper to
   *   combine default and local values.
   *
   * Form and field values passed to these functions are typed as `unknown`.
   * Put behavior that needs specific value types in the local field options.
   */
  fields?: DefaultFieldOptions
  /**
   * Define reusable form group options.
   *
   * Only `onSubmitInvalid` is supported. A local function replaces a bare default
   * function. Use a {@link DefaultOptionConfig} wrapper to call both functions
   * in the selected order.
   *
   * Form and group values passed to these functions are typed as `unknown`.
   * Put behavior that needs specific value types in the local form-group options.
   */
  formGroups?: DefaultFormGroupOptions
}
