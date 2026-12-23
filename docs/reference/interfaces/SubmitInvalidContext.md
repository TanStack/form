---
id: SubmitInvalidContext
title: SubmitInvalidContext
---

Defined in: [FormApi/formSubmit.public.ts:303](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L303)

Identifies why a form or form-group submission failed and lets
`onSubmitInvalid` suppress its exception.

## Extended by

- [`FormSubmitInvalidContext`](FormSubmitInvalidContext.md)
- [`FormGroupSubmitInvalidContext`](FormGroupSubmitInvalidContext.md)

## Type Parameters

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

***

### meta

```ts
meta: TSubmitMeta;
```

Defined in: [FormApi/formSubmit.public.ts:305](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L305)

Metadata selected when this submission attempt started.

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

***

### reason

```ts
reason: "validation" | "exception";
```

Defined in: [FormApi/formSubmit.public.ts:320](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L320)

How submission failed:
- `validation` for reported validation errors
- `exception` for a thrown value or rejected promise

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

***

### source

```ts
source: "onSubmit" | "validators";
```

Defined in: [FormApi/formSubmit.public.ts:326](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L326)

Where submission failed:
- `validators` failed during field and form or form-group validation
- `onSubmit` failed during the `onSubmit` handler
