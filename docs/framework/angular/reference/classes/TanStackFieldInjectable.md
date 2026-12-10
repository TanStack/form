---
id: TanStackFieldInjectable
title: TanStackFieldInjectable
---

Defined in: [injectable.ts:5](https://github.com/TanStack/form/blob/main/packages/angular-form/src/injectable.ts#L5)

## Type Parameters

### TFieldValue

`TFieldValue`

### TFieldError

`TFieldError` = `any`

### TForm

`TForm` = `FormApi`\<`any`, `any`, `any`\>

## Constructors

### Constructor

```ts
new TanStackFieldInjectable<TFieldValue, TFieldError, TForm>(): TanStackFieldInjectable<TFieldValue, TFieldError, TForm>;
```

#### Returns

`TanStackFieldInjectable`\<`TFieldValue`, `TFieldError`, `TForm`\>

## Properties

### \_api

```ts
_api: WritableSignal<FieldApi<TFieldValue, TFieldError, TForm>>;
```

Defined in: [injectable.ts:10](https://github.com/TanStack/form/blob/main/packages/angular-form/src/injectable.ts#L10)

## Accessors

### api

#### Get Signature

```ts
get api(): FieldApi<TFieldValue, TFieldError, TForm>;
```

Defined in: [injectable.ts:12](https://github.com/TanStack/form/blob/main/packages/angular-form/src/injectable.ts#L12)

##### Returns

`FieldApi`\<`TFieldValue`, `TFieldError`, `TForm`\>
