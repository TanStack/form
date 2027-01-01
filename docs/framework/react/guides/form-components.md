---
id: form-components
title: Form Components
---

Most forms reuse the same components. The [Splitting Forms guide](./splitting-forms) covers the basics of extracting boilerplate into separate components. For example, we can extract a `form` element that uses the form's `formId` and sets up an `onSubmit` handler:

```tsx file="FormElement.tsx" fixture=react
import type { TanStackForm } from '@tanstack/react-form'
import type { ReactNode } from 'react'

interface FormElementProps {
  form: TanStackForm
  children?: ReactNode
}

export function FormElement(props: FormElementProps) {
  return (
    <form
      id={props.form.formId}
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void props.form.handleSubmit().catch(console.error)
      }}
      onReset={(e) => {
        e.preventDefault()
        e.stopPropagation()
        props.form.reset()
      }}
    >
      {props.children}
    </form>
  )
}
```

Each time you use `useForm`, you need to import `FormElement` and pass the form to it:

<!-- ::start:tabs variant="files" -->

```tsx file="Example.tsx" fixture=react
import { useForm } from '@tanstack/react-form'
import { FormElement } from './FormElement'

function Example() {
  const form = useForm({
    defaultValues: { name: '' },
  })

  return <FormElement form={form}>{/* ... */}</FormElement>
}
```

```tsx file="FormElement.tsx" fixture=react
import type { TanStackForm } from '@tanstack/react-form'
import type { ReactNode } from 'react'

interface FormElementProps {
  form: TanStackForm
  children?: ReactNode
}

export function FormElement(props: FormElementProps) {
  return (
    <form
      id={props.form.formId}
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void props.form.handleSubmit().catch(console.error)
      }}
      onReset={(e) => {
        e.preventDefault()
        e.stopPropagation()
        props.form.reset()
      }}
    >
      {props.children}
    </form>
  )
}
```

<!-- ::end:tabs -->

This approach works for most cases, but we still have to import the components and pass the form to them each time. Form Composition lets us register the components once and access them through the form.

## Adding form components

To set up Form Composition, use `createFormHook`:

```ts
import { createFormHook } from '@tanstack/react-form'

export const { useAppForm, appFormOptions, defineAppFieldGroup } =
  createFormHook({
    formComponents: {},
  })
```

The three functions returned by `createFormHook` replace the following:

| Normal             | Form hook variant     |
| ------------------ | --------------------- |
| `useForm`          | `useAppForm`          |
| `formOptions`      | `appFormOptions`      |
| `defineFieldGroup` | `defineAppFieldGroup` |

Form hooks can also help with [field components](./field-components) and [default options](./default-options), but this guide focuses on form components.

In our example, we want `FormElement` to be available wherever we use a form. To pass that form to `FormElement` automatically, we'll use the `formComponent` helper:

```tsx file="FormElement.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { TanStackForm } from '@tanstack/react-form'
import type { ReactNode } from 'react'

export interface FormElementProps {
  form: TanStackForm
  children?: ReactNode
}

function FormElement(props: FormElementProps) {
  const { form, children } = props

  return (
    <form
    // ... the boilerplate code from earlier
    >
      {children}
    </form>
  )
}

// The form will be supplied through the `form` prop.
const { formComponent } = getFormHookHelpers()
export const FormElementComponent = formComponent.create({
  component: FormElement,
  replaceProperty: 'form',
})
```

We can then add the component to our `formComponents` object as `Form`:

```tsx file="Example.tsx" fixture=react
import { createFormHook } from '@tanstack/react-form'
import { FormElementComponent } from './FormElement'

export const { useAppForm } = createFormHook({
  formComponents: {
    Form: FormElementComponent,
  },
})

function Example() {
  const form = useAppForm({ defaultValues: { name: '' } })

  // The form is passed automatically, so we don't need a `form` prop.
  return <form.Form>{/* ... */}</form.Form>
}
```

And we're done! At the bottom of the page, you can see a larger snippet with some example components.

## Additional features

We've covered the basics of creating a form component. There are a few more things you can do with form components:

### Accessing form components of any form

You can use `TanStackForm` to type a `form` prop that accepts any React form. To access the form components you registered, you'll need a type alias that includes those components.

You can define the alias alongside `useAppForm` and use it for any form you create with that hook.

```ts
import { createFormHook } from '@tanstack/react-form'
import { FormElementComponent } from './FormElement'
import type { TanStackForm } from '@tanstack/react-form'

export const { useAppForm, appFormOptions } = createFormHook({
  formComponents: {
    Form: FormElementComponent,
  },
})

// Pass the type of the `appFormOptions` function itself to TanStackForm.
export type AnyAppForm = TanStackForm<typeof appFormOptions>

interface ExampleProps {
  // The component can render <form.Form />.
  form: AnyAppForm
}
```

### Components without a `form` prop

A form component doesn't have to accept a `form` prop. For example, we might have a styled component that separates sections of fields:

```tsx fixture=react
import { createFormHook } from '@tanstack/react-form'

function FormDivider() {
  return <hr />
}

export const { useAppForm } = createFormHook({
  formComponents: {
    // The component doesn't accept a `form` prop,
    // so we don't need to wrap it with `formComponent.create`.
    Divider: FormDivider,
  },
})
```

### Nest components

Let's say we've created `SubmitButton` and `ResetButton` form components. We often display them next to each other, so we'd like to group them in a `FormActions` component.

Since we're rendering the imported buttons directly, we need to pass the `form` prop to each one. Let's use `formComponent.create` to define `FormActions`. When we render `<form.Actions />`, `FormActions` receives the form and passes it to both buttons.

<!-- ::start:tabs variant="files" -->

```tsx file="FormActions.tsx" fixture=react
import { createFormHook, getFormHookHelpers } from '@tanstack/react-form'
import { ResetButton } from './ResetButton'
import { SubmitButton } from './SubmitButton'
import type { TanStackForm } from '@tanstack/react-form'

const { formComponent } = getFormHookHelpers()

function FormActionsComponent({ form }: { form: TanStackForm }) {
  return (
    <>
      <ResetButton form={form} />
      <SubmitButton form={form} />
    </>
  )
}

const FormActions = formComponent.create({
  component: FormActionsComponent,
  replaceProperty: 'form',
})

export const { useAppForm } = createFormHook({
  formComponents: {
    Actions: FormActions,
    SubmitButton,
    ResetButton,
  },
})
```

```tsx file="SubmitButton.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { TanStackForm } from '@tanstack/react-form'

const { formComponent } = getFormHookHelpers()

interface SubmitButtonComponentProps {
  form: TanStackForm
}

function SubmitButtonComponent(props: SubmitButtonComponentProps) {
  return (
    <button type="submit" form={props.form.formId}>
      Submit
    </button>
  )
}

export const SubmitButton = formComponent.create({
  component: SubmitButtonComponent,
  replaceProperty: 'form',
})
```

```tsx file="ResetButton.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { TanStackForm } from '@tanstack/react-form'

const { formComponent } = getFormHookHelpers()

interface ResetButtonComponentProps {
  form: TanStackForm
}

function ResetButtonComponent(props: ResetButtonComponentProps) {
  return (
    <button type="reset" form={props.form.formId}>
      Reset
    </button>
  )
}

export const ResetButton = formComponent.create({
  component: ResetButtonComponent,
  replaceProperty: 'form',
})
```

<!-- ::end:tabs -->

### Memoization and lazy loading

Form components support both `React.memo` and `React.lazy`. You can use `formComponent.create` before or after these wrappers, either order works:

<!-- ::start:tabs variant="files" -->

```tsx file="Example.tsx" fixture=react
import { lazy, Suspense } from 'react'
import { createFormHook } from '@tanstack/react-form'

const FormElementComponent = lazy(() => import('./FormElement'))
const SubmitButton = lazy(() => import('./SubmitButton'))

export const { useAppForm } = createFormHook({
  formComponents: {
    Form: FormElementComponent,
    SubmitButton,
  },
})
```

```tsx file="SubmitButton.tsx" fixture=reactFormHookHelpers
import type { TanStackForm } from '@tanstack/react-form'

interface SubmitButtonComponentProps {
  form: TanStackForm
}

function SubmitButtonComponent(props: SubmitButtonComponentProps) {
  const { form } = props

  return (
    <form.Subscribe selector={(state) => state.isSubmitting}>
      {(isSubmitting) => (
        <button type="submit" form={form.formId} disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </button>
      )}
    </form.Subscribe>
  )
}

const SubmitButton = formComponent.create({
  component: SubmitButtonComponent,
  replaceProperty: 'form',
})

export default SubmitButton
```

```tsx file="FormElement.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { TanStackForm } from '@tanstack/react-form'
import type { ReactNode } from 'react'

interface FormElementProps {
  form: TanStackForm
  children?: ReactNode
}

function FormElement(props: FormElementProps) {
  return (
    <form
      id={props.form.formId}
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void props.form.handleSubmit().catch(console.error)
      }}
      onReset={(e) => {
        e.preventDefault()
        e.stopPropagation()
        props.form.reset()
      }}
    >
      {props.children}
    </form>
  )
}

const { formComponent } = getFormHookHelpers()
const FormElementComponent = formComponent.create({
  component: FormElement,
  replaceProperty: 'form',
})

export default FormElementComponent
```

<!-- ::end:tabs -->

## Full example

<!-- ::start:tabs variant="files" -->

```tsx file="Buttons.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { TanStackForm } from '@tanstack/react-form'

const { formComponent } = getFormHookHelpers()

function FormActionsComponent({ form }: { form: TanStackForm }) {
  return (
    <>
      <ResetButton form={form} />
      <SubmitButton form={form} />
    </>
  )
}

export const FormActions = formComponent.create({
  component: FormActionsComponent,
  replaceProperty: 'form',
})

interface SubmitButtonComponentProps {
  form: TanStackForm
}

function SubmitButtonComponent(props: SubmitButtonComponentProps) {
  return (
    <button type="submit" form={props.form.formId}>
      Submit
    </button>
  )
}

export const SubmitButton = formComponent.create({
  component: SubmitButtonComponent,
  replaceProperty: 'form',
})

interface ResetButtonComponentProps {
  form: TanStackForm
}

function ResetButtonComponent(props: ResetButtonComponentProps) {
  return (
    <button type="reset" form={props.form.formId}>
      Reset
    </button>
  )
}

export const ResetButton = formComponent.create({
  component: ResetButtonComponent,
  replaceProperty: 'form',
})
```

```tsx file="Example.tsx" fixture=react
import { createFormHook } from '@tanstack/react-form'
import { FormActions, ResetButton, SubmitButton } from './Buttons'
import { FormElementComponent } from './FormElement'

export const { useAppForm } = createFormHook({
  formComponents: {
    Form: FormElementComponent,
    Divider: () => <hr />,
    Actions: FormActions,
    SubmitButton,
    ResetButton,
  },
})

function Example() {
  const form = useAppForm({ defaultValues: { name: '' } })

  return (
    <>
      <form.Form>{/* ... */}</form.Form>
      <form.Divider />
      <form.Actions />
    </>
  )
}
```

```tsx file="FormElement.tsx" fixture=react
import { getFormHookHelpers } from '@tanstack/react-form'
import type { TanStackForm } from '@tanstack/react-form'
import type { ReactNode } from 'react'

const { formComponent } = getFormHookHelpers()

interface FormElementProps {
  form: TanStackForm
  children?: ReactNode
}

function FormElement(props: FormElementProps) {
  return (
    <form
      id={props.form.formId}
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void props.form.handleSubmit().catch(console.error)
      }}
      onReset={(e) => {
        e.preventDefault()
        e.stopPropagation()
        props.form.reset()
      }}
    >
      {props.children}
    </form>
  )
}

export const FormElementComponent = formComponent.create({
  component: FormElement,
  replaceProperty: 'form',
})
```

<!-- ::end:tabs -->
