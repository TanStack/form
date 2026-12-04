---
id: FormGroupState
title: FormGroupState
---

Defined in: [FormGroupApi/FormGroupApi.public.ts:281](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L281)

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

Defined in: [FormGroupApi/FormGroupApi.public.ts:293](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L293)

***

### errors

```ts
errors: FallbackToValidationIssue<TGroupError["selfError"]>[];
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:287](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L287)

***

### isDirty

```ts
isDirty: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:289](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L289)

***

### isInvalid

```ts
isInvalid: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:292](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L292)

***

### isPristine

```ts
isPristine: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:290](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L290)

***

### isSubmitSuccessful

```ts
isSubmitSuccessful: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:295](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L295)

***

### isSubmitting

```ts
isSubmitting: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:294](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L294)

***

### isTouched

```ts
isTouched: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:288](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L288)

***

### isValid

```ts
isValid: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:291](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L291)

***

### isValidating

```ts
isValidating: boolean;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:296](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L296)

***

### meta

```ts
meta: unknown;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:286](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L286)

***

### submissionAttempts

```ts
submissionAttempts: number;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:297](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L297)

***

### values

```ts
values: TGroupValue;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:285](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L285)
