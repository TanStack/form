import { createFormHook, getFormHookHelpers } from '../../src/index.js'
import TextFieldComponent from './TextField.svelte'
import SummaryComponent from './Summary.svelte'

const { fieldComponent, formComponent, formContext } = getFormHookHelpers()

export const appForm = createFormHook({
  fieldComponents: {
    inputs: {
      TextField: fieldComponent.strict()({
        component: TextFieldComponent,
        replaceProperty: 'field',
      }),
    },
  },
  formComponents: {
    Summary: formComponent.create({
      component: SummaryComponent,
      replaceProperty: 'form',
    }),
  },
})

export const guestOptions = appForm.appFormOptions({
  defaultValues: { guest: { name: 'Tony' } },
})

export const [getGuestForm, setGuestForm] = formContext.create(guestOptions)
