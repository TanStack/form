---
id: FormComponentRegistration
title: FormComponentRegistration
---

```ts
type FormComponentRegistration<TComponent, TPropKey> = TComponent & <TMarker>(props) => ReturnType<TComponent>;
```

Defined in: [packages/react-form/src/AppForm/helpers/formComponent.public.ts:181](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/helpers/formComponent.public.ts#L181)

A component prepared by `formComponent.create()`. Direct calls retain the
original props. When registered, the form supplies the selected prop.

## Type Parameters

### TComponent

`TComponent` *extends* `FunctionComponent`\<`any`\>

Library-managed. Do not specify explicitly.

### TPropKey

`TPropKey` *extends* `StringProps`\<`TComponent`\>

Library-managed. Do not specify explicitly.

## Example

```tsx
const { formComponent } = getFormHookHelpers()

function SaveButton({ owner, label }: { owner: TanStackForm; label: string }) {
  return (
    <button type="button" onClick={() => void owner.handleSubmit()}>
      {label}
    </button>
  )
}

const Save = formComponent.create({
  component: SaveButton,
  replaceProperty: 'owner',
})

const { useAppForm } = createFormHook({
  fieldComponents: {},
  formComponents: { Save },
})

function Profile() {
  const form = useAppForm({ defaultValues: { name: '' } })
  return (
    <>
      <Save owner={form} label="Save directly" />
      <form.Save label="Save through the form" />
    </>
  )
}
```
