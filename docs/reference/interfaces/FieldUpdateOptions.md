---
id: FieldUpdateOptions
title: FieldUpdateOptions
---

Defined in: [types.public.ts:4](https://github.com/TanStack/form/blob/main/packages/form-core/src/types.public.ts#L4)

## Properties

### causeValidation?

```ts
optional causeValidation?: boolean;
```

Defined in: [types.public.ts:28](https://github.com/TanStack/form/blob/main/packages/form-core/src/types.public.ts#L28)

Whether to cause a validation run from the update.

#### Default

```ts
true
```

***

### markAsBlurred?

```ts
optional markAsBlurred?: boolean;
```

Defined in: [types.public.ts:22](https://github.com/TanStack/form/blob/main/packages/form-core/src/types.public.ts#L22)

Whether to mark the field as blurred from the update.

@default: Only true if the emitted event is a blur

***

### markAsDirty?

```ts
optional markAsDirty?: boolean;
```

Defined in: [types.public.ts:16](https://github.com/TanStack/form/blob/main/packages/form-core/src/types.public.ts#L16)

Whether to mark the field as dirty from the update.

#### Default

```ts
true
```

***

### markAsTouched?

```ts
optional markAsTouched?: boolean;
```

Defined in: [types.public.ts:10](https://github.com/TanStack/form/blob/main/packages/form-core/src/types.public.ts#L10)

Whether to mark the field as touched from the update.

#### Default

```ts
true
```
