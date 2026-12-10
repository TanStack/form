import { createErrorMap } from '../../validation/results/createErrorMap.lib'
import { parseIssuesFactory } from '../../validation/results/parseIssues.lib'
import { createOutput } from '../../validation/results/validationOutput.lib'
import {
  createSchemaErrorMap,
  createSchemaParsingHelpers,
} from '../../validation/results/standardSchema.lib'
import type { ClientSideEvents } from '../events.public'
import type {
  FormValidatorPreprocessContext,
  FormValidatorServerContext,
} from './formValidators.public'

interface FormClientInput {
  submitMeta?: unknown
  event: ClientSideEvents
  value: any
  signal: AbortSignal
  formApi: any
  triggerFieldApi?: any
}

interface FieldContextInput {
  submitMeta?: unknown
  event: ClientSideEvents | 'mount'
  value: any
  signal: AbortSignal
  formApi: any
  fieldApi: any
}

interface GroupContextInput {
  submitMeta?: unknown
  event: ClientSideEvents | 'mount'
  value: any
  signal: AbortSignal
  formApi: any
  groupApi: any
  triggerFieldApi?: any
}

function createResultHelpers(value: any) {
  return {
    createErrorMap,
    parseIssues: parseIssuesFactory(value),
    createOutput,
    ...createSchemaParsingHelpers(value, createSchemaErrorMap),
  }
}

/**
 * This context is used for events where the formApi is present.
 *
 * This is NOT usable for `onSubmit` context.
 */
export function createFormClientValidatorContext(input: FormClientInput) {
  const { value } = input
  return {
    event: input.event,
    meta: input.submitMeta,
    value,
    signal: input.signal,
    formApi: input.formApi,
    triggerFieldApi: input.triggerFieldApi,
    ...createResultHelpers(value),
  }
}

/**
 * This context is used for mount, since formApi is not constructed yet.
 */
export function createFormMountValidatorContext(input: {
  value: any
}): FormValidatorPreprocessContext<any, 'mount'> {
  const { value } = input
  return {
    event: 'mount',
    value,
    ...createResultHelpers(value),
  }
}

/**
 * This context is used on the server, since formApi does not exist there.
 */
export function createFormServerValidatorContext(input: {
  value: any
}): FormValidatorServerContext<any, 'server'> {
  const { value } = input
  return {
    event: 'server',
    value,
    ...createResultHelpers(value),
  }
}

/**
 * This context is used on the field. Always client-side.
 */
export function createFieldValidatorContext(input: FieldContextInput) {
  return {
    event: input.event,
    meta: input.submitMeta,
    value: input.value,
    signal: input.signal,
    formApi: input.formApi,
    fieldApi: input.fieldApi,
    ...createSchemaParsingHelpers(input.value, (issues) => issues.slice()),
  }
}

/**
 * This context is used on the form group. Always client-side.
 */
export function createGroupValidatorContext(input: GroupContextInput) {
  const { value } = input
  return {
    event: input.event,
    meta: input.submitMeta,
    value,
    signal: input.signal,
    formApi: input.formApi,
    groupApi: input.groupApi,
    triggerFieldApi: input.triggerFieldApi,
    ...createResultHelpers(value),
  }
}
