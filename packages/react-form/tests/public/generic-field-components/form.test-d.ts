import { createFormHook } from '../../../src'
import { Options, Pick, Select, StringInput, Text } from './Components.test-d'

export const { useAppForm } = createFormHook({
  fieldComponents: { Text, Select, Pick, Options, StringInput },
})
