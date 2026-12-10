---
id: PreactFormGroupApi
title: PreactFormGroupApi
---

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:281](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L281)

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

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:294](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L294)

***

### Field

```ts
Field: PreactFormGroupFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:287](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L287)

***

### Subscribe

```ts
Subscribe: PreactFormGroupSubscribeComponent<TGroupValue, TGroupError>;
```

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:301](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L301)
