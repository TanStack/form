---
id: SolidFormGroupApi
title: SolidFormGroupApi
---

Defined in: [packages/solid-form/src/Components.public.ts:286](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L286)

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

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>

## Properties

### ArrayField

```ts
ArrayField: SolidFormGroupArrayFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/solid-form/src/Components.public.ts:299](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L299)

***

### Field

```ts
Field: SolidFormGroupFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/solid-form/src/Components.public.ts:292](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L292)

***

### Subscribe

```ts
Subscribe: SolidFormGroupSubscribeComponent<TGroupValue, TGroupError>;
```

Defined in: [packages/solid-form/src/Components.public.ts:306](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L306)
