import type { SvelteFormElements } from './formAs.public'

interface Submittable {
  handleSubmit: () => Promise<unknown>
  reset: () => void
}

/** Creates `form.as` for a form or a form group. */
export function createFormAs(target: Submittable): SvelteFormElements['as'] {
  return () => ({
    novalidate: true,
    onsubmit: (event) => {
      event.preventDefault()
      event.stopPropagation()
      void target.handleSubmit()
    },
    onreset: (event) => {
      event.preventDefault()
      target.reset()
    },
  })
}
