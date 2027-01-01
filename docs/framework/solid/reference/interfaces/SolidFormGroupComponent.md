---
id: SolidFormGroupComponent
title: SolidFormGroupComponent
---

Defined in: [packages/solid-form/src/Components.public.ts:354](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L354)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>

```ts
SolidFormGroupComponent<TGroupName, TGroupValue, TGroupValidators, TSubmitReturn>(props): Element;
```

Defined in: [packages/solid-form/src/Components.public.ts:358](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L358)

## Type Parameters

### TGroupName

`TGroupName` *extends* `string`

### TGroupValue

`TGroupValue`

### TGroupValidators

`TGroupValidators` *extends* `FormGroupValidators`\<`TGroupValue`, `NoInfer`\<`SubmitMetaOf`\<`TForm`\>\>\>

### TSubmitReturn

`TSubmitReturn` = `void`

## Parameters

### props

[`SolidFormGroupProps`](SolidFormGroupProps.md)\<`FormDataOf`\<`TForm`\>, `TGroupName`, `TGroupValue`, `TGroupValidators`, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `TSubmitReturn`, `SubmitMetaOf`\<`TForm`\>\>

## Returns

`Element`
