import { createFormHook, getFormHookHelpers } from '@tanstack/react-form'
import TextField from '../components/text-fields'
import type { TanStackForm } from '@tanstack/react-form'

const { formComponent } = getFormHookHelpers()

function SubscribeButtonComponent({
  form,
  label,
}: {
  form: TanStackForm
  label: string
}) {
  return (
    <form.Subscribe selector={(state) => state.isSubmitting}>
      {(isSubmitting) => (
        <button type="submit" disabled={isSubmitting}>
          {label}
        </button>
      )}
    </form.Subscribe>
  )
}

const SubscribeButton = formComponent.create({
  component: SubscribeButtonComponent,
  replaceProperty: 'form',
})

const { appFormOptions, useAppForm } = createFormHook({
  fieldComponents: {
    TextField,
  },
  formComponents: {
    SubscribeButton,
  },
})

export { appFormOptions, useAppForm }
