import type {
  AllowedComponentProps,
  ComponentCustomProps,
  ComponentOptionsMixin,
  ComponentProvideOptions,
  CreateComponentPublicInstanceWithMixins,
  EmitsOptions,
  PublicProps,
  VNodeProps,
} from 'vue'

type ComponentEventProps =
  | {
      [x: `on${Capitalize<string>}`]: ((...args: never) => any) | undefined
    }
  | {
      [x: `on${Capitalize<string>}`]: ((...args: any[]) => any) | undefined
    }

export type SetupComponentProps<TProps> = TProps &
  ComponentEventProps &
  VNodeProps &
  AllowedComponentProps &
  ComponentCustomProps

export type SetupComponentInstance<TProps> =
  CreateComponentPublicInstanceWithMixins<
    TProps & ComponentEventProps,
    {},
    {},
    {},
    {},
    ComponentOptionsMixin,
    ComponentOptionsMixin,
    EmitsOptions,
    PublicProps,
    {},
    false,
    {},
    {},
    {},
    {},
    string,
    {},
    any,
    ComponentProvideOptions,
    {
      P: {}
      B: {}
      D: {}
      C: {}
      M: {}
      Defaults: {}
    },
    TProps & ComponentEventProps,
    {},
    {},
    {},
    {},
    {}
  >
