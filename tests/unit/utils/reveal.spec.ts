import { describe, expect, it } from 'vitest'
import {
  BUTTON_REVEAL_PROPERTIES,
  CARD_REVEAL_PROPERTIES,
  revealClasses,
  revealDelay,
  revealScaleClasses,
  staggeredRevealDelay,
} from '@/utils/reveal'

describe('revealClasses', () => {
  it('reveals with the default travel distance of 8', () => {
    expect(revealClasses(true)).toBe('opacity-100 translate-y-0')
    expect(revealClasses(false)).toBe('opacity-0 translate-y-8')
  })

  it('supports smaller travel distances', () => {
    expect(revealClasses(false, 5)).toBe('opacity-0 translate-y-5')
    expect(revealClasses(false, 4)).toBe('opacity-0 translate-y-4')
    expect(revealClasses(true, 4)).toBe('opacity-100 translate-y-0')
  })
})

describe('revealScaleClasses', () => {
  it('fades and scales between hidden and visible', () => {
    expect(revealScaleClasses(false)).toBe('opacity-0 scale-95')
    expect(revealScaleClasses(true)).toBe('opacity-100 scale-100')
  })
})

describe('revealDelay', () => {
  it('formats seconds', () => {
    expect(revealDelay(0)).toBe('0s')
    expect(revealDelay(0.15)).toBe('0.15s')
    expect(revealDelay(0.85)).toBe('0.85s')
  })
})

describe('staggeredRevealDelay', () => {
  it('stagger only the reveal properties of a calm card', () => {
    expect(staggeredRevealDelay(0.3, CARD_REVEAL_PROPERTIES)).toBe('0.3s, 0.3s, 0s, 0s')
    expect(staggeredRevealDelay(0.45, CARD_REVEAL_PROPERTIES)).toBe('0.45s, 0.45s, 0s, 0s')
  })

  it('keeps the background transition immediate on a calm primary button', () => {
    expect(staggeredRevealDelay(0.85, BUTTON_REVEAL_PROPERTIES)).toBe('0s, 0.85s, 0.85s')
  })
})
