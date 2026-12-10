---
id: UseAppFormHook
title: UseAppFormHook
---

```ts
type UseAppFormHook<TComponents> = <TFormData, TValidatorConfig, TValidators, TSubmitReturn, TSubmitMeta>(options) => TanStackFormApi<FormApi<TFormData, GetFormErrorTypes<TValidators, TSubmitReturn>, TSubmitMeta>, TComponents>;
```

Defined in: [packages/react-form/src/AppForm/createFormHook.public.ts:91](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/createFormHook.public.ts#L91)

## Type Parameters

### TComponents

`TComponents` *extends* [`AnyReactFormComponentMap`](AnyReactFormComponentMap.md)

## Type Parameters

### TFormData

`TFormData`

### TValidatorConfig

`TValidatorConfig` *extends* `unknown`[]

### TValidators

`TValidators`

### TSubmitReturn

`TSubmitReturn` = `void`

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Parameters

### options

`FormOptions`\<`TFormData`, `TValidatorConfig`, `TValidators`, `TSubmitReturn`, `unknown`, `TSubmitMeta`\>

## Returns

[`TanStackFormApi`](TanStackFormApi.md)\<`FormApi`\<`TFormData`, `GetFormErrorTypes`\<`TValidators`, `TSubmitReturn`\>, `TSubmitMeta`\>, `TComponents`\>
