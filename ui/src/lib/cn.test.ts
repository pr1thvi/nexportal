import { describe, it, expect } from 'vitest'
import { cn } from './cn'

describe('cn', () => {
  it('merges tailwind classes with later overrides winning', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4')
  })
})
