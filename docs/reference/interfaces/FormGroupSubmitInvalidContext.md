---
id: FormGroupSubmitInvalidContext
title: FormGroupSubmitInvalidContext
---

Defined in: [FormGroupApi/FormGroupApi.public.ts:113](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L113)

The submitted values and failure details available in the group's
`onSubmitInvalid` callback.

Use `source` to distinguish validator failures from `onSubmit` failures.
When `reason` is `'exception'`, `error` contains the thrown value.

## Extends

- [`SubmitInvalidContext`](SubmitInvalidContext.md)\<`TSubmitMeta`\>

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TGroupValue

`TGroupValue`

Library-managed. Do not specify explicitly.

### TGroupError

`TGroupError` *extends* [`ScopedErrorTypes`](ScopedErrorTypes.md)

Library-managed. Do not specify explicitly.

### TFormError

`TFormError` *extends* [`ScopedErrorTypes`](ScopedErrorTypes.md)

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

Library-managed. Do not specify explicitly.

## Properties

### error

```ts
error: unknown;
```

Defined in: [FormApi/formSubmit.public.ts:333](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L333)

The exception from validation or `onSubmit`. Always `undefined` when
`reason` is `validation`.

An exception can also be `undefined`; check `reason` to distinguish the cases.

#### Inherited from

[`SubmitInvalidContext`](SubmitInvalidContext.md).[`error`](SubmitInvalidContext.md#error)

***

### formApi

```ts
formApi: FormApi<TFormData, TFormError, TSubmitMeta>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:138](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L138)

The form that contains the group.

***

### groupApi

```ts
groupApi: FormGroupApi<TGroupValue, TGroupError, FormApi<TFormData, TFormError, TSubmitMeta>>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:143](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L143)

The group whose submission failed. Its current `value` can include
edits made after submission started.

***

### meta

```ts
meta: TSubmitMeta;
```

Defined in: [FormApi/formSubmit.public.ts:305](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L305)

Metadata selected when this submission attempt started.

#### Inherited from

[`SubmitInvalidContext`](SubmitInvalidContext.md).[`meta`](SubmitInvalidContext.md#meta)

***

### preventThrow

```ts
preventThrow: () => void;
```

Defined in: [FormApi/formSubmit.public.ts:347](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L347)

Prevents this submission's exception from rejecting `handleSubmit()`.

Call during `onSubmitInvalid`, before it returns or its returned promise
settles. Has no effect when `reason` is `validation`.

The submission remains unsuccessful. `handleSubmit()` resolves with any
collected validation errors, or an empty array.

#### Returns

`void`

#### Remarks

**Important:** This does not suppress exceptions thrown or rejected by
`onSubmitInvalid` itself.

#### Inherited from

[`SubmitInvalidContext`](SubmitInvalidContext.md).[`preventThrow`](SubmitInvalidContext.md#preventthrow)

***

### reason

```ts
reason: "validation" | "exception";
```

Defined in: [FormApi/formSubmit.public.ts:320](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L320)

How submission failed:
- `validation` for reported validation errors
- `exception` for a thrown value or rejected promise

#### Inherited from

[`SubmitInvalidContext`](SubmitInvalidContext.md).[`reason`](SubmitInvalidContext.md#reason)

***

### reset

```ts
reset: SubmitResetFn<TGroupValue>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:131](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L131)

Resets the group and lets this attempt record its failure by default.

Pass new values to replace the group's defaults. Set
`keepSubmissionAttempts: true` to keep the attempt count and leave
the group's fields touched.

#### Remarks

**Important:** Setting `discardSubmission: true` clears the outcome,
aborts the callback's signal, and disables further calls to this helper.

***

### signal

```ts
signal: AbortSignal;
```

Defined in: [FormApi/formSubmit.public.ts:314](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L314)

The same signal passed to this attempt's `onSubmit`, if it ran.

A newer submission or unmount aborts the signal. Reset also aborts it
unless you pass `keepSubmission: true` to the submitting form or group.
A running callback is still awaited. Aborting the signal leaves `reason`
unchanged and does not automatically suppress exceptions.

#### Inherited from

[`SubmitInvalidContext`](SubmitInvalidContext.md).[`signal`](SubmitInvalidContext.md#signal)

***

### source

```ts
source: "onSubmit" | "validators";
```

Defined in: [FormApi/formSubmit.public.ts:326](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L326)

Where submission failed:
- `validators` failed during field and form or form-group validation
- `onSubmit` failed during the `onSubmit` handler

#### Inherited from

[`SubmitInvalidContext`](SubmitInvalidContext.md).[`source`](SubmitInvalidContext.md#source)

***

### value

```ts
value: TGroupValue;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:136](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L136)

The group values captured at the start of the failed attempt.
Later edits do not change these values.
