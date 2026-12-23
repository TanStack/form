---
id: ServerSubmitConfig
title: ServerSubmitConfig
---

Defined in: [FormApi/formServerState.public.ts:245](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L245)

Callbacks for handling a server submission and restoring form values.

## Type Parameters

### TValues

`TValues`

Library-managed. Do not specify explicitly.

### TValidators

`TValidators`

Library-managed. Do not specify explicitly.

### TArgs

`TArgs` *extends* `unknown`[]

Library-managed. Do not specify explicitly.

### TResult

`TResult`

Library-managed. Do not specify explicitly.

## Properties

### getValuesToRestore?

```ts
optional getValuesToRestore?: (value) => TValues | undefined;
```

Defined in: [FormApi/formServerState.public.ts:270](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L270)

Selects the values to restore after a native submission, even if
validation fails. Return a complete set of values that are safe to send
to the browser, or `undefined` to use the form's default values.

If `onSubmit` calls `reset`, the handler skips this callback and uses
the reset values instead.

#### Parameters

##### value

`TValues`

#### Returns

`TValues` \| `undefined`

#### Default

```ts
Returns the submitted values unchanged.
```

***

### onSubmit

```ts
onSubmit: (context, ...args) => TResult | Promise<TResult>;
```

Defined in: [FormApi/formServerState.public.ts:256](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L256)

Handles the submitted values after server validation succeeds.
The handler passes any extra arguments after the context and waits
for this callback to finish before returning the result.

#### Parameters

##### context

[`ServerSubmitContext`](ServerSubmitContext.md)\<`TValues`, `TValidators`\>

##### args

...`TArgs`

#### Returns

`TResult` \| `Promise`\<`TResult`\>
