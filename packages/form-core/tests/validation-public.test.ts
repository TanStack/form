import { describe, expect, it } from 'vitest'
import { createValidator, createValidators } from '../src'

describe('validation public helpers', () => {
  it('creates validators by pairing options with run functions', () => {
    const run = () => null
    const validator = createValidator({
      bailIfInvalid: true,
      triggers: ['change'],
    })(run)

    expect(validator).toEqual({
      bailIfInvalid: true,
      triggers: ['change'],
      run,
    })
  })

  it('creates multiple validators from option and run tuples', () => {
    const firstRun = () => null
    const secondRun = () => ({ message: 'Required' })

    const validators = createValidators([
      { triggers: ['change'] },
      { bailIfInvalid: true, triggers: ['blur'] },
    ])(firstRun, secondRun)

    expect(validators).toEqual([
      { triggers: ['change'], run: firstRun },
      { bailIfInvalid: true, triggers: ['blur'], run: secondRun },
    ])
  })
})
