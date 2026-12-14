import { describe, expect, it } from 'vitest'
import { toKebabCase } from '@/utils/testId'

describe('toKebabCase', () => {
  it('converts camelCase', () => {
    expect(toKebabCase('objectEdge')).toBe('object-edge')
    expect(toKebabCase('aiWorkflowAutomation')).toBe('ai-workflow-automation')
  })

  it('converts PascalCase', () => {
    expect(toKebabCase('PrimeupTrainee')).toBe('primeup-trainee')
    expect(toKebabCase('SkillBadge')).toBe('skill-badge')
  })

  it('leaves kebab-case unchanged', () => {
    expect(toKebabCase('a-b-testing')).toBe('a-b-testing')
    expect(toKebabCase('dotnet-core')).toBe('dotnet-core')
  })

  it('collapses punctuation and symbols', () => {
    expect(toKebabCase('node.js')).toBe('node-js')
    expect(toKebabCase('C#')).toBe('c')
    expect(toKebabCase('.NET Core')).toBe('net-core')
    expect(toKebabCase('a  b')).toBe('a-b')
    expect(toKebabCase('-vue-')).toBe('vue')
  })

  it('handles acronyms and digits', () => {
    expect(toKebabCase('HTTPServer')).toBe('http-server')
    expect(toKebabCase('version2Beta')).toBe('version2-beta')
    expect(toKebabCase('web3')).toBe('web3')
  })

  it('returns an empty string for empty input', () => {
    expect(toKebabCase('')).toBe('')
  })
})
