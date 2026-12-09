export interface SubmitEventContext<TSubmitMeta> {
  event: 'submit'
  submitMeta: TSubmitMeta
}

export interface NonSubmitEventContext<TEvent extends string> {
  event: TEvent
  submitMeta?: undefined
}
