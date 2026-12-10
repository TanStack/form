export interface SubmitEventContext<TSubmitMeta> {
  event: 'submit'
  meta: TSubmitMeta
}

export interface NonSubmitEventContext<TEvent extends string> {
  event: TEvent
  meta?: undefined
}
