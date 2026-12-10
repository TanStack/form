---
id: PreactFormGroupProps
title: PreactFormGroupProps
---

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:304](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L304)

## Extends

- `Omit`\<`FormGroupOptions`\<`TFormData`, `TGroupName`, `TGroupValue`, `TGroupValidators`, `TFormError`, `TSubmitReturn`, `TSubmitMeta`\>, `"form"`\>

## Type Parameters

### TFormData

`TFormData`

### TGroupName

`TGroupName`

### TGroupValue

`TGroupValue`

### TGroupValidators

`TGroupValidators` *extends* `FormGroupValidators`\<`TGroupValue`, `NoInfer`\<`TSubmitMeta`\>\>

### TFormError

`TFormError` *extends* `ScopedErrorTypes`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `FunctionComponent`\<`any`\>\>

### TSubmitReturn

`TSubmitReturn` = `void`

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### children

```ts
children: (groupApi) => ComponentChildren;
```

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:328](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L328)

#### Parameters

##### groupApi

[`PreactFormGroupApi`](PreactFormGroupApi.md)\<`TGroupValue`, `ToFormGroupErrorTypes`\<`NoInfer`\<`TGroupValidators`\>, `NoInfer`\<`TSubmitReturn`\>\>, `FormApi`\<`TFormData`, `TFormError`, `TSubmitMeta`\>, `TFieldComponents`\>

#### Returns

`ComponentChildren`
