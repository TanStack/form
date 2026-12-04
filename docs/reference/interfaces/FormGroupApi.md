---
id: FormGroupApi
title: FormGroupApi
---

Defined in: [FormGroupApi/FormGroupApi.public.ts:300](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L300)

## Type Parameters

### TFormData

`TFormData`

### TGroupName

`TGroupName`

### TGroupValue

`TGroupValue`

### TGroupError

`TGroupError` *extends* [`ScopedErrorTypes`](ScopedErrorTypes.md)

### TFormError

`TFormError` *extends* [`ScopedErrorTypes`](ScopedErrorTypes.md)

## Properties

### atom

```ts
atom: ReadonlyAtom<FormGroupState<TGroupValue, TGroupError>>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:310](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L310)

***

### form

```ts
readonly form: FormApi<TFormData, TFormError>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:307](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L307)

***

### handleSubmit

```ts
handleSubmit: () => Promise<FormattedValidationError<TGroupValue>[]>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:323](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L323)

Submits the group and returns a flat array of issues and error maps.

Exceptions reject after submission state is cleaned up, unless
`onSubmitInvalid` calls `preventThrow()`.

#### Returns

`Promise`\<[`FormattedValidationError`](../type-aliases/FormattedValidationError.md)\<`TGroupValue`\>[]\>

***

### name

```ts
readonly name: TGroupName;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:308](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L308)

***

### reset

```ts
reset: () => void;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:324](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L324)

#### Returns

`void`

***

### state

```ts
readonly state: FormGroupState<TGroupValue, TGroupError>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:311](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L311)

***

### validate

```ts
validate: (signal) => Promise<FormattedValidationError<TGroupValue>[]>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:314](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L314)

Returns a flat array of issues and error maps with group-relative field paths.

#### Parameters

##### signal

[`DynamicValidatorTriggers`](../type-aliases/DynamicValidatorTriggers.md)

#### Returns

`Promise`\<[`FormattedValidationError`](../type-aliases/FormattedValidationError.md)\<`TGroupValue`\>[]\>

***

### value

```ts
readonly value: TGroupValue;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:312](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L312)
