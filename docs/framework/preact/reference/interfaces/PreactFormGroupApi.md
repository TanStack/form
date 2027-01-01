---
id: PreactFormGroupApi
title: PreactFormGroupApi
---

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:279](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L279)

## Extends

- `FormGroupApi`\<`TGroupValue`, `TGroupError`, `TForm`\>

## Type Parameters

### TGroupValue

`TGroupValue`

### TGroupError

`TGroupError` *extends* `ScopedErrorTypes`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `FunctionComponent`\<`any`\>\>

## Properties

### ArrayField

```ts
ArrayField: PreactFormGroupArrayFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:292](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L292)

***

### Field

```ts
Field: PreactFormGroupFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:285](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L285)

***

### Subscribe

```ts
Subscribe: PreactFormGroupSubscribeComponent<TGroupValue, TGroupError>;
```

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:299](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L299)
