---
id: splitting-forms
title: Splitting Forms
---

Large forms can quickly become hard to read when they combine lots of logic with UI. This guide walks through two main ways
to organize that code in separate files: extracting field components and splitting a form into sections.

## Split field components

Let's assume you're hooking up an input component:

```tsx title="Example.tsx" fixture=react
import { useForm } from '@tanstack/react-form'

function Example() {
  const form = useForm({
    defaultValues: { firstName: '' },
  })

  return (
    <form.Field name="firstName">
      {(field) => (
        <>
          <label>
            First name
            <input
              type="text"
              name={field.name}
              value={field.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              aria-invalid={field.meta.isInvalid}
            />
          </label>
          {field.errors.map((error) => (
            <small key={error.message} role="alert">
              {error.message}
            </small>
          ))}
        </>
      )}
    </form.Field>
  )
}
```

Repeating this UI for every field is cumbersome, and we risk forgetting a few props.

The error display doesn't depend on the field's value, so we can reuse it with any form field. Use `ReadonlyFormField` to type its `field` prop:

```tsx title="FieldInfo.tsx" fixture=react
import type { ReadonlyFormField } from '@tanstack/react-form'

interface FieldInfoProps {
  field: ReadonlyFormField
}

export function FieldInfo(props: FieldInfoProps) {
  return props.field.errors.map((error) => (
    <small key={error.message} role="alert">
      {error.message}
    </small>
  ))
}
```

The text input reads and writes strings, so use `FormField<string>` for its `field` prop.

```tsx title="TextInput.tsx" fixture=react
import type { FormField } from '@tanstack/react-form'

interface TextInputProps {
  label: string
  field: FormField<string>
}

export function TextInput(props: TextInputProps) {
  const { field, label } = props
  return (
    <label>
      {label}
      <input
        type="text"
        name={field.name}
        value={field.value}
        onBlur={field.handleBlur}
        onChange={(event) => field.handleChange(event.target.value)}
        aria-invalid={field.meta.isInvalid}
      />
    </label>
  )
}
```

> [!NOTE] Field reactivity
> `form.Field` rerenders automatically when the field's data changes. You may memoize components or use the React Compiler.
>
> See the [state subscription section](./form-state#creating-reactive-ui) for more details.

Our original form is now much smaller:

<!-- ::start:tabs variant="files" -->

```tsx file="Example.tsx" fixture=react
import { useForm } from '@tanstack/react-form'
import { TextInput } from './TextInput'
import { FieldInfo } from './FieldInfo'

function Example() {
  const form = useForm({
    defaultValues: { firstName: '' },
  })

  return (
    <form.Field name="firstName">
      {(field) => (
        <>
          <TextInput field={field} label="First name" />
          <FieldInfo field={field} />
        </>
      )}
    </form.Field>
  )
}
```

```tsx file="TextInput.tsx" fixture=react
import type { FormField } from '@tanstack/react-form'

interface TextInputProps {
  label: string
  field: FormField<string>
}

export function TextInput(props: TextInputProps) {
  const { field, label } = props
  return (
    <label>
      {label}
      <input
        type="text"
        name={field.name}
        value={field.value}
        onBlur={field.handleBlur}
        onChange={(event) => field.handleChange(event.target.value)}
        aria-invalid={field.meta.isInvalid}
      />
    </label>
  )
}
```

```tsx file="FieldInfo.tsx" fixture=react
import type { ReadonlyFormField } from '@tanstack/react-form'

interface FieldInfoProps {
  field: ReadonlyFormField
}

export function FieldInfo(props: FieldInfoProps) {
  return props.field.errors.map((error) => (
    <small key={error.message} role="alert">
      {error.message}
    </small>
  ))
}
```

<!-- ::end:tabs -->

### When should I use `ReadonlyFormField`?

Let's create a component that displays the length of a field's current value.

```tsx title="CharacterCounter.tsx" fixture=react
import type { FormField } from '@tanstack/react-form'

interface CharacterCounterProps {
  field: FormField<string>
}

export function CharacterCounter(props: CharacterCounterProps) {
  return <span>{props.field.value.length}</span>
}
```

Even though `CharacterCounter` only reads the field's value, `FormField<string>` is **mutable**.

What happens if we pass `CharacterCounter` a field that only accepts `'a'` or `'b'`?

- Both values are strings, so `CharacterCounter` can read the length of either one.
- But `FormField<string>` also lets the component call `field.handleChange('Unrelated value')`, which would give the field a value it doesn't accept.

That's why TypeScript won't let us pass a field of type `FormField<'a' | 'b'>` to a component that expects `FormField<string>`.

We can use `ReadonlyFormField` to tell TypeScript that `CharacterCounter` only needs to read the field's value.

```tsx title="CharacterCounter.tsx" fixture=react
import type { ReadonlyFormField } from '@tanstack/react-form'

interface CharacterCounterProps {
  field: ReadonlyFormField<string>
}

export function CharacterCounter(props: CharacterCounterProps) {
  return <span>{props.field.value.length}</span>
}
```

Now we can pass `CharacterCounter` any string field, including one that only accepts `'a'` or `'b'`. Inside the component, we no longer have access to `handleChange`.

If your component doesn't use the field's value, you can omit the type argument. Let's revisit the `FieldInfo` component from earlier.

```tsx title="FieldInfo.tsx" fixture=react
import type { ReadonlyFormField } from '@tanstack/react-form'

interface FieldInfoProps {
  field: ReadonlyFormField
}

export function FieldInfo(props: FieldInfoProps) {
  return props.field.errors.map((error) => (
    <small key={error.message} role="alert">
      {error.message}
    </small>
  ))
}
```

## Split a large form

For large forms, you may want to move sections of the UI into separate files. To preserve type safety, each component needs to
know which form options to expect:

```ts file="FormOptions.ts"
import { formOptions } from '@tanstack/react-form'
import type { TanStackForm } from '@tanstack/react-form'

export const sharedOptions = formOptions({
  // Shared options should include default values
  // and validators. Both affect the form's type
  defaultValues: { firstName: '' },
  validators: [/* ... */],
})

// Get the form's type from these options
export type SharedForm = TanStackForm<typeof sharedOptions>
```

Each section can now accept a form with this type:

```tsx file="SplitSection.tsx" fixture=react
import type { SharedForm } from './FormOptions'

interface SplitSectionProps {
  form: SharedForm
}

export function SplitSection(props: SplitSectionProps) {
  const { form } = props
  // You now have typed access to the form's fields
  return <form.Field name="firstName">{() => null /* ... */}</form.Field>
}
```

In the main component that defines the form, reuse the shared options:

```ts
import { useForm } from '@tanstack/react-form'
import { sharedOptions } from './FormOptions'

function MainForm({
  myAsyncData,
}: {
  myAsyncData?: typeof sharedOptions.defaultValues
}) {
  const form = useForm(sharedOptions)

  // You can override the default values with async data
  const asyncForm = useForm({
    ...sharedOptions,
    defaultValues: myAsyncData ?? sharedOptions.defaultValues,
  })

  // You may also add callbacks
  const extendedForm = useForm({
    ...sharedOptions,
    onSubmit: () => {
      /* ... */
    },
    onSubmitInvalid: () => {
      /* ... */
    },
    errorVisibility: () => true,
  })
}
```

> [!NOTE] Form reactivity
> A form does not rerender on its own.
>
> See the [state subscription section](./form-state#creating-reactive-ui) for more details.

<!-- TODO create field group guide and link here -->

<!-- TODO create form context guide and link here -->
