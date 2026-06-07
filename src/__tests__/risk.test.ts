import { describe, it, expect } from 'vitest'
import { calculateUnifiedRisk } from '../lib/risk/unifiedScoring'

describe('calculateUnifiedRisk', () => {
  it('should return NONE risk bucket if all points are 0', () => {
    const result = calculateUnifiedRisk({
      gender: 'MEN',
      age: 35,
      points: {},
    })

    expect(result.score).toBe(0)
    expect(result.bucket).toBe('NONE')
    expect(result.overrideTriggered).toBe(false)
  })

  it('should trigger HIGH risk override when post-menopausal bleeding occurs for women (q2 >= 8)', () => {
    const result = calculateUnifiedRisk({
      gender: 'WOMEN',
      age: 55,
      points: { q2: 8 },
    })

    expect(result.bucket).toBe('HIGH')
    expect(result.overrideTriggered).toBe(true)
    expect(result.reasons).toContain('Post-menopausal or post-coital bleeding (OV1).')
  })

  it('should trigger HIGH risk override for men when q1 >= 8', () => {
    const result = calculateUnifiedRisk({
      gender: 'MEN',
      age: 40,
      points: { q1: 8 },
    })

    expect(result.bucket).toBe('HIGH')
    expect(result.overrideTriggered).toBe(true)
    expect(result.reasons).toContain('Severe breast lump/swelling characteristics detected (OV3).')
  })

  it('should correctly sum S1, S2, and S3 scores', () => {
    const result = calculateUnifiedRisk({
      gender: 'MEN',
      age: 45,
      // q1 (S1), q4 (S2), q8 (S3_base)
      points: { q1: 2, q4: 2, q8: 2 },
    })

    // S1 = 2 (q1)
    // S2 = 2 (q4)
    // S3 = 2 (q8)
    // Total = S1 + S2 + S3 = 6 -> Maps to MEDIUM
    expect(result.score).toBe(6)
    expect(result.bucket).toBe('MEDIUM')
  })

  it('should trigger family history and active symptom bonus (+6 to S3) if q11 >= 4 and S1 > 0', () => {
    const result = calculateUnifiedRisk({
      gender: 'WOMEN',
      age: 30,
      // q11 = 4 (S3_base = 4), q1 = 1 (S1 = 1)
      // S1 = 1
      // S2 = 0
      // S3_base = 4
      // S1 > 0 triggers m1Effect = 6 -> S3 = 4 + 6 = 10
      // Total = 1 + 10 = 11
      points: { q11: 4, q1: 1 },
    })

    expect(result.score).toBe(11)
    expect(result.reasons).toContain('Bonus: Strong family history with active symptoms (+6 to S3).')
  })
})
