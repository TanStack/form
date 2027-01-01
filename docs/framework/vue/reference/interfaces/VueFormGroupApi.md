---
id: VueFormGroupApi
title: VueFormGroupApi
---

Defined in: [packages/vue-form/src/VueForm/Components.public.ts:362](https://github.com/TanStack/form/blob/main/packages/vue-form/src/VueForm/Components.public.ts#L362)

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

`TFieldComponents` *extends* `Record`\<`string`, `Component`\>

## Properties

### ArrayField

```ts
ArrayField: VueFormGroupArrayFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/vue-form/src/VueForm/Components.public.ts:375](https://github.com/TanStack/form/blob/main/packages/vue-form/src/VueForm/Components.public.ts#L375)

***

### Field

```ts
Field: VueFormGroupFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/vue-form/src/VueForm/Components.public.ts:368](https://github.com/TanStack/form/blob/main/packages/vue-form/src/VueForm/Components.public.ts#L368)

***

### Subscribe

```ts
Subscribe: VueFormGroupSubscribeComponent<TGroupValue, TGroupError>;
```

Defined in: [packages/vue-form/src/VueForm/Components.public.ts:382](https://github.com/TanStack/form/blob/main/packages/vue-form/src/VueForm/Components.public.ts#L382)
