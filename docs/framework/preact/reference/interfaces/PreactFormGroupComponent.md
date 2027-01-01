---
id: PreactFormGroupComponent
title: PreactFormGroupComponent
---

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:336](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L336)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `FunctionComponent`\<`any`\>\>

```ts
PreactFormGroupComponent<TGroupName, TGroupValue, TGroupValidators, TSubmitReturn>(props): ComponentChildren;
```

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:340](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L340)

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

[`PreactFormGroupProps`](PreactFormGroupProps.md)\<`FormDataOf`\<`TForm`\>, `TGroupName`, `TGroupValue`, `TGroupValidators`, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `TSubmitReturn`, `SubmitMetaOf`\<`TForm`\>\>

## Returns

`ComponentChildren`
