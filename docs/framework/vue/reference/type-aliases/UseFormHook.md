---
id: UseFormHook
title: UseFormHook
---

```ts
type UseFormHook<TComponents> = <TFormData, TValidatorConfig, TValidators, TSubmitReturn, TSubmitMeta>(options) => TanStackFormApi<FormApi<TFormData, GetFormErrorTypes<TValidators, TSubmitReturn>, TSubmitMeta>, TComponents>;
```

Defined in: [packages/vue-form/src/VueForm/useForm.public.ts:14](https://github.com/TanStack/form/blob/main/packages/vue-form/src/VueForm/useForm.public.ts#L14)

## Type Parameters

### TComponents

`TComponents` *extends* [`AnyVueFormComponentMap`](AnyVueFormComponentMap.md)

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

`FormOptions`\<`TFormData`, `TValidatorConfig`, `TValidators`, `TSubmitReturn`, `unknown`, `TSubmitMeta`\>

## Returns

[`TanStackFormApi`](TanStackFormApi.md)\<`FormApi`\<`TFormData`, `GetFormErrorTypes`\<`TValidators`, `TSubmitReturn`\>, `TSubmitMeta`\>, `TComponents`\>
