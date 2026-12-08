/** Returns the portfolio cash reward for a wildcard after admin approval. */
export function wildcardReward(predictedRank: number, actualRank: number | null): number {
  if (actualRank === null) return 0
  const distance = Math.abs(predictedRank - actualRank)
  if (distance === 0) return 500
  if (distance <= 10) return 250
  if (distance <= 25) return 150
  if (distance <= 50) return 100
  return 50
}
