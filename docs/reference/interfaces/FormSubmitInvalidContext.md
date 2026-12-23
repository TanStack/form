---
id: FormSubmitInvalidContext
title: FormSubmitInvalidContext
---

Defined in: [FormApi/formSubmit.public.ts:362](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L362)

Gives `onSubmitInvalid` the submitted values, form instance, and details of a
validation failure or exception.

## Remarks

**Important:** Handling an exception in `onSubmitInvalid` does not prevent
`handleSubmit()` from rejecting. Call `preventThrow()` during the callback
to suppress the submission's exception.

## Extends

- [`SubmitInvalidContext`](SubmitInvalidContext.md)\<`TSubmitMeta`\>

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TFormError

`TFormError` *extends* [`ScopedErrorTypes`](ScopedErrorTypes.md)

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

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

Defined in: [FormApi/formSubmit.public.ts:380](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L380)

The form whose submission failed. Use `formApi.state` to inspect current
values and validation state, including edits made since submission started.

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
reset: SubmitResetFn<TFormData>;
```

Defined in: [FormApi/formSubmit.public.ts:375](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L375)

Reset this form while allowing submission to finish.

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
value: TFormData;
```

Defined in: [FormApi/formSubmit.public.ts:373](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L373)

The form values captured when this submission started, without schema
transformations applied.

Field edits made while submission is pending do not replace these values.
