---
id: FieldComponentRegistration
title: FieldComponentRegistration
---

```ts
type FieldComponentRegistration<TComponent, TKey> = PreparedFieldComponent<TComponent, {
  key: TKey;
}>;
```

Defined in: [packages/react-form/src/AppForm/helpers/fieldComponent.public.ts:48](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/fieldComponent.public.ts#L48)

A component prepared by `fieldComponent.create()`. Direct calls retain the
original props. When registered, the field supplies the selected prop.

## Type Parameters

### TComponent

`TComponent` *extends* `AnyFieldComponent`

Library-managed. Do not specify explicitly.

### TKey

`TKey` *extends* `string`

Library-managed. Do not specify explicitly.
