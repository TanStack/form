---
id: SolidFormGroupComponent
title: SolidFormGroupComponent
---

Defined in: [packages/solid-form/src/Components.public.ts:356](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L356)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>

```ts
SolidFormGroupComponent<TGroupName, TGroupValue, TGroupValidators, TSubmitReturn>(props): Element;
```

Defined in: [packages/solid-form/src/Components.public.ts:360](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L360)

## Type Parameters

### TGroupName

`TGroupName` *extends* `string`

### TGroupValue

`TGroupValue` *extends* `unknown`

### TGroupValidators

`TGroupValidators` *extends* `FormGroupValidators`\<`TGroupValue`, `NoInfer`\<`SubmitMetaOf`\<`TForm`\>\>\>

### TSubmitReturn

`TSubmitReturn` = `void`

## Parameters

### props

[`SolidFormGroupProps`](SolidFormGroupProps.md)\<`FormDataOf`\<`TForm`\>, `TGroupName`, `TGroupValue`, `TGroupValidators`, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `TSubmitReturn`, `SubmitMetaOf`\<`TForm`\>\>

## Returns

`Element`
