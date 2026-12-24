---
id: CreateAppForm
title: CreateAppForm
---

```ts
type CreateAppForm<TComponents> = <TFormData, TValidatorConfig, TValidators, TSubmitReturn, TSubmitMeta, TLocalFields>(options) => TanStackFormApi<FormApi<TFormData, GetFormErrorTypes<TValidators, TSubmitReturn>, TSubmitMeta>, WithLocalFields<TComponents, TLocalFields>>;
```

Defined in: [packages/svelte-form/src/AppForm/createFormHook.public.ts:88](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/createFormHook.public.ts#L88)

The signature of `createAppForm`. The returned form includes the hook's
registered components and infers error types from validators and
`onSubmit`. Omitting `onSubmit` adds no submission errors to the type.

## Type Parameters

### TComponents

`TComponents` *extends* [`AnySvelteFormComponentMap`](AnySvelteFormComponentMap.md)

Library-managed. Do not specify explicitly.

## Type Parameters

### TFormData

`TFormData`

Library-managed. Do not specify explicitly.

### TValidatorConfig

`TValidatorConfig` *extends* `unknown`[]

Library-managed. Do not specify explicitly.

### TValidators

`TValidators`

Library-managed. Do not specify explicitly.

### TSubmitReturn

`TSubmitReturn` = `void`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta` = `undefined`

Library-managed. Do not specify explicitly.

### TLocalFields

`TLocalFields` *extends* [`SvelteComponentTree`](SvelteComponentTree.md) \| `undefined` = `undefined`

Library-managed. Do not specify explicitly.

## Parameters

### options

() => [`AppFormOptions`](../interfaces/AppFormOptions.md)\<`TFormData`, `TValidatorConfig`, `TValidators`, `TSubmitReturn`, `TSubmitMeta`, `TLocalFields`\>

## Returns

[`TanStackFormApi`](TanStackFormApi.md)\<`FormApi`\<`TFormData`, `GetFormErrorTypes`\<`TValidators`, `TSubmitReturn`\>, `TSubmitMeta`\>, `WithLocalFields`\<`TComponents`, `TLocalFields`\>\>
