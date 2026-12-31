/**
 * No-op validator the default validation logic uses to clear stale `onServer`
 * errors during validation. Kept as a shared reference so form validation can
 * skip only this built-in cleanup validator, not custom server-cause validators.
 * @private
 */
export const serverErrorCleanupValidator = () => undefined
