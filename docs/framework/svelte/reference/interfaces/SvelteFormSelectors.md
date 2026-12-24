---
id: SvelteFormSelectors
title: SvelteFormSelectors
---

Defined in: [packages/svelte-form/src/SvelteForm/formApiTypes.public.ts:13](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/formApiTypes.public.ts#L13)

## Type Parameters

### TFormData

`TFormData`

### TFormError

`TFormError` *extends* `ScopedErrorTypes`

## Properties

### useSelector

```ts
useSelector: <TSelected>(selector?) => object;
```

Defined in: [packages/svelte-form/src/SvelteForm/formApiTypes.public.ts:17](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/SvelteForm/formApiTypes.public.ts#L17)

#### Type Parameters

##### TSelected

`TSelected` = `FormState`\<`TFormData`, `TFormError`\>

#### Parameters

##### selector?

(`state`) => `TSelected`

#### Returns

`object`

##### current

```ts
readonly current: TSelected;
```
