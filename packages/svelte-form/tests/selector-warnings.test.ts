import { describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/svelte'
import { userEvent } from '@testing-library/user-event'
import SelectorForm from './selector-warnings.svelte'

const user = userEvent.setup()

describe('form.useSelector', () => {
  it('does not emit Svelte proxy equality warnings when a field changes', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      const { getByTestId } = render(SelectorForm)
      const input = getByTestId('firstName')

      await user.type(input, 'Ada')

      expect(input).toHaveValue('Ada')
      expect(getByTestId('error-map')).toHaveTextContent('{}')
      expect(
        warn.mock.calls.filter(([message]) =>
          String(message).includes('state_proxy_equality_mismatch'),
        ),
      ).toEqual([])
    } finally {
      warn.mockRestore()
    }
  })
})
