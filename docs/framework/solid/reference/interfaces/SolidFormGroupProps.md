---
id: SolidFormGroupProps
title: SolidFormGroupProps
---

Defined in: [packages/solid-form/src/Components.public.ts:322](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L322)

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

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>

### TSubmitReturn

`TSubmitReturn` = `void`

### TSubmitMeta

`TSubmitMeta` = `undefined`

## Properties

### children

```ts
children: (groupApi) => Element;
```

Defined in: [packages/solid-form/src/Components.public.ts:346](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L346)

#### Parameters

##### groupApi

[`SolidFormGroupAccessor`](../type-aliases/SolidFormGroupAccessor.md)\<`TGroupValue`, `ToFormGroupErrorTypes`\<`NoInfer`\<`TGroupValidators`\>, `NoInfer`\<`TSubmitReturn`\>\>, `FormApi`\<`TFormData`, `TFormError`, `TSubmitMeta`\>, `TFieldComponents`\>

#### Returns

`Element`
