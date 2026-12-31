import { createFormHook, getFormHookHelpers } from '@tanstack/react-form'
import TextField from '../components/text-fields.tsx'
import type { ReactForm } from '@tanstack/react-form'

const { formComponent } = getFormHookHelpers()

function SubscribeButtonComponent({
  form,
  label,
}: {
  form: ReactForm
  label: string
}) {
  return (
    <form.Subscribe selector={(state) => state.isSubmitting}>
      {(isSubmitting) => <button disabled={isSubmitting}>{label}</button>}
    </form.Subscribe>
  )
}

const SubscribeButton = formComponent.create({
  component: SubscribeButtonComponent,
  replaceProperty: 'form',
})

export const { appFormOptions, defineAppFieldGroup, useAppForm } =
  createFormHook({
    fieldComponents: {
      TextField,
    },
    formComponents: {
      SubscribeButton,
    },
  })
