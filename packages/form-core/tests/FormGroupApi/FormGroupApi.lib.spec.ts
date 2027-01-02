import { describe, expect, it, vi } from 'vitest'
import { InternalFormApi } from '../../src/FormApi/FormApi.lib'
import { InternalFormGroupApi } from '../../src/FormGroupApi/FormGroupApi.lib'

describe('InternalFormGroupApi - defaultValues', () => {
  it('reads updated defaults and applies field and array operations relative to the group', () => {
    const form = new InternalFormApi({
      defaultValues: { city: 'Paris', address: { city: 'Bern', lines: ['a'] } },
    })
    const group = new InternalFormGroupApi({ form, name: 'address' })
    group.reset({ city: 'Basel', lines: ['b'] })
    group.pushFieldValue('lines', 'c')
    group.setFieldValue('city', 'Geneva')
    expect(group.defaultValues).toEqual({ city: 'Basel', lines: ['b'] })
    expect(group.state.isDefaultValue).toBe(false)
    expect(form.state.values).toEqual({
      city: 'Paris',
      address: { city: 'Geneva', lines: ['b', 'c'] },
    })
    group.resetField('city')
    group.removeFieldValue('lines', 1)
    expect(group.getFieldValue('city')).toBe('Basel')
    expect(group.state.isDefaultValue).toBe(true)
    expect(group.state.meta.isDirty).toBe(true)
  })
})

describe('InternalFormGroupApi - reset', () => {
  it('cancels pending group listeners and notifies another group watching the reset field', () => {
    const form = new InternalFormApi({
      defaultValues: { billing: { city: 'Bern' }, shipping: { city: '' } },
    })
    const abort = vi.fn()
    const reset = vi.fn()
    const billing = new InternalFormGroupApi({
      form,
      name: 'billing',
      listeners: [
        {
          triggers: ['change'],
          run: ({ signal }) =>
            new Promise<void>((resolve) =>
              signal.addEventListener('abort', () => {
                abort()
                resolve()
              }),
            ),
        },
      ],
    })
    const shipping = new InternalFormGroupApi({
      form,
      name: 'shipping',
      listeners: [
        {
          triggers: ['reset'],
          watchFields: ['billing.city'],
          run: ({ fieldApi, formApi, groupApi }) => {
            reset(fieldApi?.name)
            groupApi.setFieldValue(
              'city',
              formApi.getFieldValue('billing.city'),
            )
          },
        },
      ],
    })
    billing.setFieldValue('city', 'Basel')
    billing.reset()
    expect(abort).toHaveBeenCalledOnce()
    expect(reset).toHaveBeenCalledWith('billing.city')
    expect(shipping.value.city).toBe('Bern')
  })
})
