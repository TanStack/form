import { describe, expect, it } from 'vitest'
import { parseIssuesFactory } from '../../src/validation/results/parseIssues.lib'

describe('parseIssuesFactory', () => {
  it('routes field issues to their paths and keeps pathless issues on the form', () => {
    const nameIssue = { message: 'Name is required', path: ['name'] }
    const otherNameIssue = { message: 'Name is too short', path: ['name'] }
    const itemIssue = {
      message: 'Item name is required',
      path: [{ key: 'items' }, { key: '0' }, { key: 'name' }],
    }
    const formIssue = { message: 'Check the form' }
    const emptyPathIssue = { message: 'Empty path', path: [] }
    const normalizedEmptyPathIssue = {
      message: 'Path normalizes to empty',
      path: ['', { key: '' }],
    }
    const parseIssues = parseIssuesFactory({ name: '', items: [{ name: '' }] })

    const result = parseIssues([
      nameIssue,
      formIssue,
      otherNameIssue,
      itemIssue,
      emptyPathIssue,
      normalizedEmptyPathIssue,
    ])

    expect(result).toMatchObject({
      form: [formIssue, emptyPathIssue, normalizedEmptyPathIssue],
      fields: {
        name: [nameIssue, otherNameIssue],
        'items[0].name': [itemIssue],
      },
    })
  })

  it('returns an empty error map for no issues', () => {
    const parseIssues = parseIssuesFactory({ name: '' })

    const result = parseIssues([])

    expect(result.form).toEqual([])
    expect(result.fields).toEqual({})
  })
})
