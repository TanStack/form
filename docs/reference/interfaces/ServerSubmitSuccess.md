---
id: ServerSubmitSuccess
title: ServerSubmitSuccess
---

Defined in: [FormApi/formServerState.public.ts:143](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L143)

The result of a successful server submission.

## Extends

- `ServerSubmitResultBase`\<`TValues`\>

## Type Parameters

### TOutput

`TOutput`

Library-managed. Do not specify explicitly.

### TValues

`TValues`

Library-managed. Do not specify explicitly.

## Properties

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

### data

```ts
data: TOutput;
```

Defined in: [FormApi/formServerState.public.ts:149](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L149)

The value passed to `createOutput` in `onSubmit`, or `undefined` if omitted.

***

### success

```ts
success: true;
```

Defined in: [FormApi/formServerState.public.ts:147](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L147)
