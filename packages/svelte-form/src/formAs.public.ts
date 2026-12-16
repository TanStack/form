import type { HTMLFormAttributes } from 'svelte/elements'

/**
 * The attributes that wire a `<form>` element to a form or a form group:
 * submitting it submits the form, and resetting it resets the form. The
 * form's validators replace the browser's, so `novalidate` keeps attributes
 * such as `required` from showing the browser's own messages.
 */
export interface SvelteFormElements {
  /**
   * Wires a `<form>` element: `<form {...form.as('form')}>`. Its submit runs
   * `handleSubmit` without reloading the page or the browser's validation,
   * and its reset runs `reset`.
   */
  as: (type: 'form') => HTMLFormAttributes
}
