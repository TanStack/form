---
id: UseFormHook
title: UseFormHook
---

```ts
type UseFormHook<TComponents> = <TFormData, TValidatorConfig, TValidators, TSubmitReturn, TSubmitMeta>(options) => InferredFormApi<FormApi<TFormData, GetFormErrorTypes<TValidators, TSubmitReturn>, TSubmitMeta>, TComponents>;
```

Defined in: [packages/react-form/src/ReactForm/useForm.public.ts:14](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/useForm.public.ts#L14)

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

[`InferredFormApi`](InferredFormApi.md)\<`FormApi`\<`TFormData`, `GetFormErrorTypes`\<`TValidators`, `TSubmitReturn`\>, `TSubmitMeta`\>, `TComponents`\>
