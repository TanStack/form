---
id: FormGroupState
title: FormGroupState
---

Defined in: [FormGroupApi/FormGroupApi.public.ts:290](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L290)

## Type Parameters

### TGroupValue

`TGroupValue`

### TGroupError

`TGroupError` *extends* [`ScopedErrorTypes`](ScopedErrorTypes.md)

## Properties

### canSubmit

```ts
canSubmit: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:302](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L302)

***

### errors

```ts
errors: FallbackToValidationIssue<TGroupError["selfError"]>[];
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:296](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L296)

***

### isDirty

```ts
isDirty: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:298](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L298)

***

### isInvalid

```ts
isInvalid: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:301](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L301)

***

### isPristine

```ts
isPristine: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:299](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L299)

***

### isSubmitSuccessful

```ts
isSubmitSuccessful: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:306](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L306)

***

### isSubmitted

```ts
isSubmitted: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:305](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L305)

Whether the group has completed a submission, including a failed one.

***

### isSubmitting

```ts
isSubmitting: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:303](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L303)

***

### isTouched

```ts
isTouched: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:297](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L297)

***

### isValid

```ts
isValid: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:300](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L300)

***

### isValidating

```ts
isValidating: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:307](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L307)

***

### meta

```ts
meta: unknown;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:295](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L295)

***

### submissionAttempts

```ts
submissionAttempts: number;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:308](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L308)

***

### values

```ts
values: TGroupValue;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:294](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L294)
