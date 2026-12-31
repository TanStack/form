---
id: GenericFieldComponentRegistration
title: GenericFieldComponentRegistration
---

```ts
type GenericFieldComponentRegistration<TComponent, TBinding, TKey> = PreparedFieldComponent<TComponent, GenericFieldComponentMetadata<TBinding, TKey>>;
```

Defined in: [packages/react-form/src/AppForm/helpers/fieldComponent.public.ts:86](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/fieldComponent.public.ts#L86)

A generic component returned by `createComponent()`.

Register it in `fieldComponents` with `createFormHook` so each field's
value type determines the types of the remaining props. When rendering
the component directly, pass the field prop yourself.

## Type Parameters

### TComponent

`TComponent` *extends* `AnyFieldComponent`

Library-managed. Do not specify explicitly.

### TBinding

`TBinding`

Library-managed. Do not specify explicitly.

### TKey

`TKey` *extends* `PropertyKey`

Library-managed. Do not specify explicitly.
