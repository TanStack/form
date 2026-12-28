import { createFormHook } from '../../../src'
import { Pick, Select, Text } from './Components.test-d'

export const { useAppForm } = createFormHook({
  fieldComponents: { Text, Select, Pick },
})
