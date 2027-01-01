import React from 'react'
import { createFormHook, getFormHookHelpers } from '../../../src'
import { FormComponentStatus } from './FormComponentStatus'

const { formComponent } = getFormHookHelpers()
const Status = formComponent.create({
  component: FormComponentStatus,
  replaceProperty: 'owner',
})
const { useAppForm } = createFormHook({
  fieldComponents: {},
  formComponents: {},
})

export function StandaloneFormStatus() {
  const form = useAppForm({ defaultValues: { name: 'Alice' } })

  return <Status owner={form} />
}
