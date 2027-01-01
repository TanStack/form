---
id: UseAppFormHook
title: UseAppFormHook
---

```ts
type UseAppFormHook<TComponents> = <TFormData, TValidatorConfig, TValidators, TSubmitReturn, TSubmitMeta, TLocalFields>(options) => InferredFormApi<FormApi<TFormData, GetFormErrorTypes<TValidators, TSubmitReturn>, TSubmitMeta>, WithLocalFields<TComponents, TLocalFields>>;
```

Defined in: [packages/react-form/src/AppForm/createFormHook.public.ts:90](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/createFormHook.public.ts#L90)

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

### TLocalFields

`TLocalFields` *extends* [`ReactComponentTree`](ReactComponentTree.md) \| `undefined` = `undefined`

## Parameters

### options

[`AppFormOptions`](../interfaces/AppFormOptions.md)\<`TFormData`, `TValidatorConfig`, `TValidators`, `TSubmitReturn`, `TSubmitMeta`, `TLocalFields`\>

## Returns

[`InferredFormApi`](InferredFormApi.md)\<`FormApi`\<`TFormData`, `GetFormErrorTypes`\<`TValidators`, `TSubmitReturn`\>, `TSubmitMeta`\>, `WithLocalFields`\<`TComponents`, `TLocalFields`\>\>
