import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-svelte'
import { userEvent } from 'vitest/browser'
import BaseForm from './adapter/BaseForm.svelte'
import AppForm from './adapter/AppForm.svelte'
import FieldGroup from './adapter/FieldGroup.svelte'
import IdentityFieldGroup from './adapter/IdentityFieldGroup.svelte'
import ParityForm from './adapter/ParityForm.svelte'
import Composition from './adapter/Composition.svelte'
import FormFieldComponents from './adapter/FormFieldComponents.svelte'
import ReactiveState from './adapter/ReactiveState.svelte'

describe('Svelte Form v2 adapter', () => {
  it('renders reactive fields, arrays, subscriptions, groups, and resets', async () => {
    const { getByLabelText, getByRole, getByTestId } = await render(BaseForm)

    const name = getByLabelText('Name')
    await name.clear()
    await userEvent.type(name, 'x')
    expect(getByRole('alert')).toHaveTextContent('Name is too short')
    await name.clear()
    await userEvent.type(name, 'Updated')
    expect(getByTestId('name-value')).toHaveTextContent('Updated')
    await expect.element(getByRole('status')).toHaveTextContent('Edited')

    await getByRole('button', { name: 'Push' }).click()
    expect(getByTestId('items')).toHaveTextContent('one,two')

    const guest = getByLabelText('Guest')
    await guest.clear()
    await userEvent.type(guest, 'Changed')
    expect(getByTestId('group-value')).toHaveTextContent('Changed')
    const selectedGuest = getByTestId('selected-guest')
    await expect.element(selectedGuest).toHaveTextContent('Changed')

    await expect.element(getByTestId('visible')).not.toBeInTheDocument()
    await getByRole('button', { name: 'Show' }).click()
    expect(getByTestId('visible')).toBeInTheDocument()

    await getByRole('button', { name: 'Reset' }).click()
    expect(name).toHaveValue('Rodney')
    await expect.element(getByRole('status')).toHaveTextContent('Pristine')
    expect(getByTestId('items')).toHaveTextContent('reset')
    expect(getByTestId('group-value')).toHaveTextContent('Reset Guest')
    await expect.element(selectedGuest).toHaveTextContent('Reset Guest')
  })

  it('reads the form state reactively, one key at a time', async () => {
    let successReads = 0
    const { getByLabelText, getByRole, getByTestId } = await render(
      ReactiveState,
      { onSuccessRead: () => successReads++ },
    )
    expect(getByTestId('submitted')).toHaveTextContent('false')

    await userEvent.type(getByLabelText('Name'), 'Tony')
    expect(getByTestId('length')).toHaveTextContent('4')
    // Typing changed the values, not isSubmitSuccessful.
    expect(successReads).toBe(1)

    await getByRole('button', { name: 'Submit' }).click()
    await expect.element(getByTestId('submitted')).toHaveTextContent('true')
    expect(getByTestId('kept-submitted')).toHaveTextContent('true')
    expect(getByTestId('same-state')).toHaveTextContent('true')
    expect(successReads).toBe(2)
  })

  it('rejects writes to form state properties', async () => {
    const { getByRole, getByTestId } = await render(ReactiveState)
    await getByRole('button', { name: 'Try changing isSubmitting' }).click()
    expect(getByTestId('writable')).toHaveTextContent('false')
  })

  it('provides typed app field and form contexts through form groups', async () => {
    const { getByRole, getByTestId } = await render(AppForm)
    expect(getByTestId('app-field')).toHaveTextContent('Name:guest.name:Tony')
    expect(getByTestId('summary')).toHaveTextContent(
      JSON.stringify({ guest: { name: 'Tony' } }),
    )
    expect(getByTestId('context-name')).toHaveTextContent('Tony')
    await getByRole('button', { name: 'Update label' }).click()
    expect(getByTestId('app-field')).toHaveTextContent(
      'Guest name:guest.name:Tony',
    )
  })

  it('keeps context pairs apart and forwards bindings', async () => {
    const { getByRole, getByTestId } = await render(Composition)
    expect(getByTestId('context-name')).toHaveTextContent('Tony')
    await getByRole('button', { name: 'Increment' }).click()
    expect(getByTestId('count')).toHaveTextContent('1')
  })

  it('adds the field components of one form to the ones of its hook', async () => {
    const { getByTestId } = await render(FormFieldComponents)
    expect(getByTestId('app-field')).toHaveTextContent('Name:name:Tony')
    const numbers = getByTestId('number-field').elements()
    expect(numbers[0]).toHaveTextContent('Age:age:30')
    expect(numbers[1]).toHaveTextContent('Shared age:age:41')
    const summaries = getByTestId('summary').elements()
    expect(summaries[0]).toHaveTextContent(
      JSON.stringify({ name: 'Tony', age: 30 }),
    )
    expect(summaries[1]).toHaveTextContent(JSON.stringify({ age: 41 }))
  })

  it('maps reusable logical fields and forwards methods and stores', async () => {
    const { getByRole, getByTestId } = await render(FieldGroup)
    expect(getByTestId('logical-field')).toHaveTextContent(
      'profile.name:Initial',
    )
    expect(getByTestId('logical-dirty')).toHaveTextContent('false')
    await getByRole('button', { name: 'Update logical' }).click()
    expect(getByTestId('logical-value')).toHaveTextContent('Updated')
    expect(getByTestId('logical-dirty')).toHaveTextContent('true')
    expect(getByTestId('logical-field')).toHaveTextContent(
      'profile.name:Updated',
    )
    await getByRole('button', { name: 'Move logical item' }).click()
    expect(getByTestId('logical-items')).toHaveTextContent('b,c,a')
  })

  it('defaults omitted bindings to same-named form fields', async () => {
    const { getByRole, getByTestId } = await render(IdentityFieldGroup)
    expect(getByTestId('logical-field')).toHaveTextContent('name:Initial')
    await getByRole('button', { name: 'Update logical' }).click()
    expect(getByTestId('logical-value')).toHaveTextContent('Updated')
    expect(getByTestId('logical-field')).toHaveTextContent('name:Updated')
    await getByRole('button', { name: 'Move logical item' }).click()
    expect(getByTestId('logical-items')).toHaveTextContent('b,c,a')
  })

  it('prefixes watched fields, preserves field registration, and isolates array updates', async () => {
    let watchedCalls = 0
    let mountCalls = 0
    let unmountCalls = 0
    const { getByRole, getByTestId, unmount } = await render(ParityForm, {
      watchedListener: () => watchedCalls++,
      mountListener: () => mountCalls++,
      unmountListener: () => unmountCalls++,
    })

    await getByRole('button', { name: 'Change watched field' }).click()
    expect(watchedCalls).toBe(1)

    const initialMounts = mountCalls
    const initialUnmounts = unmountCalls
    await getByRole('button', { name: 'Update options' }).click()
    expect(mountCalls).toBe(initialMounts)
    expect(unmountCalls).toBe(initialUnmounts)

    const initialArrayRuns = Number(
      getByTestId('array-runs').element().textContent,
    )
    await getByRole('button', { name: 'Change array child' }).click()
    expect(Number(getByTestId('array-runs').element().textContent)).toBe(
      initialArrayRuns,
    )

    await getByRole('button', { name: 'Push array item' }).click()
    expect(Number(getByTestId('array-runs').element().textContent)).toBe(
      initialArrayRuns + 1,
    )
    expect(getByTestId('array-length')).toHaveTextContent('2')

    await getByRole('button', { name: 'Blur array' }).click()
    expect(getByTestId('array-blurred')).toHaveTextContent('true')

    await unmount()
    expect(mountCalls - unmountCalls).toBe(0)
  })
})
