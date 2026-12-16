import { afterEach, describe, expect, it, vi } from 'vitest'
import { yearsOfExperience } from '@/utils/experience'

describe('yearsOfExperience', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('counts whole years since the earliest start date', () => {
    expect(yearsOfExperience(new Date(2026, 11, 15))).toBe(7)
  })

  it('returns zero during the start month', () => {
    expect(yearsOfExperience(new Date(2019, 3, 1))).toBe(0)
  })

  it('clamps to zero before the earliest start date', () => {
    expect(yearsOfExperience(new Date(2018, 0, 1))).toBe(0)
  })

  it('defaults to the current date', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 15))
    expect(yearsOfExperience()).toBe(7)
  })
})
