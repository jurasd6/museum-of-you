import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('vite Pages base (E2-21)', () => {
  it('defaults production base to /museum-of-you/ and documents VITE_BASE override', () => {
    const source = readFileSync(resolve(process.cwd(), 'vite.config.ts'), 'utf8')
    expect(source).toContain("'/museum-of-you/'")
    expect(source).toContain('VITE_BASE')
    expect(source).toContain('isPreview')
  })
})
