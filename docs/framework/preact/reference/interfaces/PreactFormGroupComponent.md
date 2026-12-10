---
id: PreactFormGroupComponent
title: PreactFormGroupComponent
---

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:338](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L338)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `FunctionComponent`\<`any`\>\>

```ts
PreactFormGroupComponent<TGroupName, TGroupValue, TGroupValidators, TSubmitReturn>(props): ComponentChildren;
```

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:342](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L342)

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

[`PreactFormGroupProps`](PreactFormGroupProps.md)\<`FormDataOf`\<`TForm`\>, `TGroupName`, `TGroupValue`, `TGroupValidators`, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `TSubmitReturn`, `SubmitMetaOf`\<`TForm`\>\>

## Returns

`ComponentChildren`
