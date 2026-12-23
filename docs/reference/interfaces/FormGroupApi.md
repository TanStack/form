---
id: FormGroupApi
title: FormGroupApi
---

Defined in: [FormGroupApi/FormGroupApi.public.ts:311](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L311)

## Type Parameters

### TGroupValue

`TGroupValue`

### TGroupError

`TGroupError` *extends* [`ScopedErrorTypes`](ScopedErrorTypes.md)

### TForm

`TForm`

## Properties

### atom

```ts
atom: ReadonlyAtom<FormGroupState<TGroupValue, TGroupError>>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:319](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L319)

***

### form

```ts
readonly form: TForm;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:316](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L316)

***

### handleSubmit

```ts
handleSubmit: HandleSubmitFn<TGroupValue, SubmitMetaOf<TForm>>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:332](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L332)

Submits the group and returns a flat array of issues and error maps.

Exceptions reject after submission state is cleaned up, unless
`onSubmitInvalid` calls `preventThrow()`.

***

### name

```ts
readonly name: string;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:317](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L317)

***

### reset

```ts
reset: ResetFn<TGroupValue>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:334](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L334)

Reset this group's values, defaults and submission state independently.

***

### state

```ts
readonly state: FormGroupState<TGroupValue, TGroupError>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:320](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L320)

***

### validate

```ts
validate: (signal) => Promise<FormattedValidationError<TGroupValue>[]>;
```

Defined in: [FormGroupApi/FormGroupApi.public.ts:323](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L323)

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

Defined in: [FormGroupApi/FormGroupApi.public.ts:321](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts#L321)
