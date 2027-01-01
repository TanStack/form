import React from 'react'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { TanStackForm } from '../../../src'

function Save({ label }: { form: TanStackForm; label: string }) {
  return <button>{label}</button>
}

function Notice({ message }: { message: string }) {
  return <p>{message}</p>
}

function TextField({ label }: { label: string }) {
  return <input aria-label={label} />
}

function IncompatibleComponent(_props: { count: number }) {
  return null
}

const { formComponent, formHook } = getFormHookHelpers()
const inputs = formHook.namespace({ TextField })
const SaveRegistration = formComponent.create({
  component: Save,
  replaceProperty: 'form',
})

createFormHook({
  fieldComponents: {},
  formComponents: {
    // @ts-expect-error nested form components require a namespace
    layout: { Notice },
  },
})

const { appFormOptions: requiredOptions } = createFormHook({
  fieldComponents: { inputs },
  formComponents: { Save: SaveRegistration, Notice },
})

function RequiresComponents({
  form,
}: {
  form: TanStackForm<typeof requiredOptions>
}) {
  return (
    <>
      <form.Save label="Save" />
      <form.Notice message="Notice" />
      {/* @ts-expect-error TanStackForm exposes bound components */}
      <form.Save form={form} label="Save" />
    </>
  )
}

const Consumer = formComponent.create({
  component: RequiresComponents,
  replaceProperty: 'form',
})
const MemoConsumer = React.memo(Consumer)
const LazyConsumer = React.lazy(() => Promise.resolve({ default: Consumer }))
const MemoLazyConsumer = React.memo(LazyConsumer)
const LazyMemoConsumer = React.lazy(() =>
  Promise.resolve({ default: MemoConsumer }),
)
const { appFormOptions, useAppForm } = createFormHook({
  fieldComponents: { inputs },
  formComponents: {
    Save: SaveRegistration,
    Notice,
    Consumer,
    MemoConsumer,
    LazyConsumer,
    MemoLazyConsumer,
    LazyMemoConsumer,
  },
})

createFormHook({
  fieldComponents: { inputs },
  formComponents: {
    // @ts-expect-error the required Save and Notice components are absent
    Consumer,
    // @ts-expect-error memo preserves the required form components
    MemoConsumer,
    // @ts-expect-error lazy preserves the required form components
    LazyConsumer,
    // @ts-expect-error nested memo and lazy preserve the required form components
    MemoLazyConsumer,
    // @ts-expect-error nested lazy and memo preserve the required form components
    LazyMemoConsumer,
  },
})

createFormHook({
  fieldComponents: { inputs },
  formComponents: {
    Save: IncompatibleComponent,
    Notice,
    // @ts-expect-error Save has incompatible props
    Consumer,
    // @ts-expect-error memo preserves checks for incompatible component props
    MemoConsumer,
  },
})

createFormHook({
  fieldComponents: { TextField },
  formComponents: {
    Save: SaveRegistration,
    Notice,
    Consumer,
    MemoLazyConsumer,
  },
})

const profileOptions = appFormOptions({ defaultValues: { name: '' } })

function FromOptions({ form }: { form: TanStackForm<typeof profileOptions> }) {
  return (
    <>
      <form.Consumer />
      <form.Field name="name">
        {(field) => <field.inputs.TextField label="Name" />}
      </form.Field>
    </>
  )
}

function RegisteredComponents() {
  const form = useAppForm(profileOptions)
  return (
    <>
      <form.Consumer />
      <form.MemoConsumer />
      <form.LazyConsumer />
      <form.MemoLazyConsumer />
      <form.LazyMemoConsumer />
      <form.Save label="Save" />
      <FromOptions form={form} />
    </>
  )
}

void RegisteredComponents

const actions = formHook.namespace({ Save: SaveRegistration, Notice })
const { Notice: Message, ...buttons } = actions
const nested = createFormHook({
  formComponents: {
    layout: formHook.namespace({ actions: { ...buttons, Message } }),
  },
})

function Footer({
  form,
}: {
  form: TanStackForm<typeof nested.appFormOptions>
}) {
  return <form.layout.actions.Save label="Save" />
}

const RegisteredFooter = formComponent.create({
  component: Footer,
  replaceProperty: 'form',
})
const withFooter = createFormHook({
  formComponents: {
    layout: formHook.namespace({
      actions: { ...buttons, Message },
      Footer: RegisteredFooter,
    }),
  },
})

createFormHook({
  formComponents: {
    // @ts-expect-error Footer needs a Save component that accepts a label
    layout: formHook.namespace({
      actions: formHook.namespace({ Save: IncompatibleComponent, Message }),
      Footer: RegisteredFooter,
    }),
  },
})

function NestedComponents() {
  const form = withFooter.useAppForm({ defaultValues: {} })
  return (
    <>
      <form.layout.Footer />
      <form.layout.actions.Message message="Saved" />
      {/* @ts-expect-error the input was renamed when spreading the namespace */}
      <form.layout.actions.Notice message="Saved" />
      {/* @ts-expect-error the form is injected */}
      <form.layout.actions.Save form={form} label="Save" />
      {/* @ts-expect-error the label remains required */}
      <form.layout.actions.Save />
    </>
  )
}

void NestedComponents
