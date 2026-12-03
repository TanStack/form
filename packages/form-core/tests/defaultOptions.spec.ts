import { describe, expect, it } from 'vitest'
import { resolveDefaultOptions } from '../src/defaultOptions.lib'
import type { DefaultOptionBehavior } from '../src'

const defaultListener = {
  triggers: ['change'] as Array<'change'>,
  run: () => {},
}
const localListener = { triggers: ['change'] as Array<'change'>, run: () => {} }

describe('resolveDefaultOptions', () => {
  it('retains the original options without defaults', () => {
    const options = { defaultValues: {} }
    expect(resolveDefaultOptions(options)).toBe(options)
  })

  it('unwraps defaults and inherits when the local value is undefined', () => {
    const onSubmitInvalid = () => {}
    const errorVisibility = () => true
    const resolved = resolveDefaultOptions(
      { defaultValues: {}, errorVisibility: undefined },
      {
        errorVisibility,
        onSubmitInvalid: {
          value: onSubmitInvalid,
          behaviour: 'replaceDefault',
        },
      },
    )
    expect(resolved).toEqual({
      defaultValues: {},
      errorVisibility,
      onSubmitInvalid,
    })
  })

  it.each<{
    behaviour: DefaultOptionBehavior
    expected: Array<typeof defaultListener>
  }>([
    { behaviour: 'replaceDefault', expected: [localListener] },
    { behaviour: 'defaultFirst', expected: [defaultListener, localListener] },
    { behaviour: 'localFirst', expected: [localListener, defaultListener] },
  ])(
    'resolves listener arrays using $behaviour without mutation',
    ({ behaviour, expected }) => {
      const defaultListeners = [defaultListener]
      const localListeners = [localListener]
      Object.freeze(defaultListeners)
      Object.freeze(localListeners)
      const resolved = resolveDefaultOptions(
        { defaultValues: {}, listeners: localListeners },
        { listeners: { value: defaultListeners, behaviour } },
      )
      expect(resolved.listeners).toEqual(expected)
      expect(defaultListeners).toEqual([defaultListener])
      expect(localListeners).toEqual([localListener])
    },
  )
})
