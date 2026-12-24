---
id: CreateForm
title: CreateForm
---

```ts
type CreateForm = <TFormData, TValidatorConfig, TValidators, TSubmitReturn, TSubmitMeta>(options) => TanStackFormApi<FormApi<TFormData, GetFormErrorTypes<TValidators, TSubmitReturn>, TSubmitMeta>, DefaultSvelteFormComponentMap>;
```

Defined in: [packages/svelte-form/src/SvelteForm/createForm.public.ts:25](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/createForm.public.ts#L25)

The signature of `createForm`. The returned form infers error types from
validators and `onSubmit`. Omitting `onSubmit` adds no submission errors
to the type.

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

## Parameters

### options

() => `FormOptions`\<`TFormData`, `TValidatorConfig`, `TValidators`, `TSubmitReturn`, `unknown`, `TSubmitMeta`\>

## Returns

[`TanStackFormApi`](TanStackFormApi.md)\<`FormApi`\<`TFormData`, `GetFormErrorTypes`\<`TValidators`, `TSubmitReturn`\>, `TSubmitMeta`\>, [`DefaultSvelteFormComponentMap`](DefaultSvelteFormComponentMap.md)\>
