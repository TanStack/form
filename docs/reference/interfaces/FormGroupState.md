---
id: FormGroupState
title: FormGroupState
---

Defined in: [FormGroupApi/FormGroupApi.public.ts:283](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L283)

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

Defined in: [FormGroupApi/FormGroupApi.public.ts:295](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L295)

***

### errors

```ts
errors: FallbackToValidationIssue<TGroupError["selfError"]>[];
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:289](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L289)

***

### isDirty

```ts
isDirty: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:291](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L291)

***

### isInvalid

```ts
isInvalid: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:294](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L294)

***

### isPristine

```ts
isPristine: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:292](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L292)

***

### isSubmitSuccessful

```ts
isSubmitSuccessful: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:297](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L297)

***

### isSubmitting

```ts
isSubmitting: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:296](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L296)

***

### isTouched

```ts
isTouched: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:290](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L290)

***

### isValid

```ts
isValid: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:293](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L293)

***

### isValidating

```ts
isValidating: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:298](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L298)

***

### meta

```ts
meta: unknown;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:288](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L288)

***

### submissionAttempts

```ts
submissionAttempts: number;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:299](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L299)

***

### values

```ts
values: TGroupValue;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:287](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L287)
