---
id: CreateFormHook
title: CreateFormHook
---

```ts
type CreateFormHook = <TFormData, TValidatorConfig, TValidators, TSubmitReturn, TSubmitMeta>(options) => TanStackFormApi<FormApi<TFormData, GetFormErrorTypes<TValidators, TSubmitReturn>, TSubmitMeta>, DefaultSolidFormComponentMap>;
```

Defined in: [packages/solid-form/src/createForm.public.ts:12](https://github.com/TanStack/form/blob/main/packages/solid-form/src/createForm.public.ts#L12)

## Type Parameters

### TFormData

`TFormData`

### TValidatorConfig

`TValidatorConfig` *extends* `unknown`[]

### TValidators

`TValidators`

### TSubmitReturn

`TSubmitReturn`

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Parameters

### options

`Accessor`\<`FormOptions`\<`TFormData`, `TValidatorConfig`, `TValidators`, `TSubmitReturn`, `unknown`, `TSubmitMeta`\>\>

## Returns

[`TanStackFormApi`](TanStackFormApi.md)\<`FormApi`\<`TFormData`, `GetFormErrorTypes`\<`TValidators`, `TSubmitReturn`\>, `TSubmitMeta`\>, [`DefaultSolidFormComponentMap`](DefaultSolidFormComponentMap.md)\>
