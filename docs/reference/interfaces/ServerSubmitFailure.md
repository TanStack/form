---
id: ServerSubmitFailure
title: ServerSubmitFailure
---

Defined in: [FormApi/formServerState.public.ts:160](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L160)

The result when server validation fails or `onSubmit` returns errors.

## Extends

- `ServerSubmitResultBase`\<`TValues`\>.[`OnSubmitError`](../type-aliases/OnSubmitError.md)\<`TError`\>

## Type Parameters

### TError

`TError`

Library-managed. Do not specify explicitly.

### TValues

`TValues`

Library-managed. Do not specify explicitly.

## Properties

### \[submitErrorSymbol\]

```ts
readonly [submitErrorSymbol]: TError;
```

Defined in: [FormApi/formSubmit.public.ts:57](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formSubmit.public.ts#L57)

#### Inherited from

```ts
OnSubmitError.[submitErrorSymbol]
```

***

### ~tanstackForm

```ts
readonly ~tanstackForm: object;
```

Defined in: [FormApi/formServerState.public.ts:122](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L122)

**`Internal`**

#### id

```ts
id: string;
```

#### reset?

```ts
optional reset?: object;
```

##### reset.defaultValues?

```ts
optional defaultValues?: TValues;
```

##### reset.keepSubmission

```ts
keepSubmission: boolean;
```

##### reset.keepSubmissionAttempts

```ts
keepSubmissionAttempts: boolean;
```

##### reset.values?

```ts
optional values?: TValues;
```

#### validationResults

```ts
validationResults: object[];
```

#### Inherited from

```ts
ServerSubmitResultBase.~tanstackForm
```

***

### success

```ts
success: false;
```

Defined in: [FormApi/formServerState.public.ts:162](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L162)
