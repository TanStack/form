---
id: FieldUpdateOptions
title: FieldUpdateOptions
---

Defined in: [types.public.ts:8](https://github.com/TanStack/form/blob/main/packages/form-core/src/types.public.ts#L8)

## Properties

### causeValidation?

```ts
optional causeValidation?: boolean;
```

Defined in: [types.public.ts:32](https://github.com/TanStack/form/blob/main/packages/form-core/src/types.public.ts#L32)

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

Defined in: [types.public.ts:26](https://github.com/TanStack/form/blob/main/packages/form-core/src/types.public.ts#L26)

Whether to mark the field as blurred from the update.

@default: Only true if the emitted event is a blur

***

### markAsDirty?

```ts
optional markAsDirty?: boolean;
```

Defined in: [types.public.ts:20](https://github.com/TanStack/form/blob/main/packages/form-core/src/types.public.ts#L20)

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

Defined in: [types.public.ts:14](https://github.com/TanStack/form/blob/main/packages/form-core/src/types.public.ts#L14)

Whether to mark the field as touched from the update.

#### Default

```ts
true
```
