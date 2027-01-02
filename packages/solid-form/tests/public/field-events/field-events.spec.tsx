import { render } from 'solid-js/web'
import { expect, it, onTestFinished, vi } from 'vitest'
import { page } from 'vitest/browser'
import { PendingWatches } from './PendingWatches'

it('keeps scheduled matches when a listener moves the watch to another slot', async () => {
  const report = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  onTestFinished(() => container.remove())
  const dispose = render(() => <PendingWatches report={report} />, container)
  onTestFinished(dispose)
  const source = page.getByRole('button', { name: 'Change source' })
  await source.click()
  expect(report.mock.calls.flat()).toEqual([
    'first listener',
    'first validator',
  ])
  report.mockClear()
  await source.click()
  expect(report.mock.calls.flat()).toEqual([
    'second listener',
    'second validator',
  ])
})
