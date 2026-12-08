import { StringField } from './StringField'
import type { ProfileForm } from './sharedForm'

interface FormSectionProps {
  form: ProfileForm
}

export function FormSection(props: FormSectionProps) {
  const { form } = props

  return (
    <>
      <form.Field name="address.street">
        {(field) => <StringField field={field} />}
      </form.Field>
      <form.Field name="address.country">
        {(field) => <StringField field={field} />}
      </form.Field>
    </>
  )
}
