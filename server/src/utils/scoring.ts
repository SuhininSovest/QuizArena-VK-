/**
 * src/utils/scoring.ts
 * Score calculation with time-based bonus.
 *
 * Formula:
 *   timeBonus = max(0.5, 1 - (timeTaken / timeLimit) * 0.5)
 *   score     = round(basePoints * timeBonus)
 *
 * - Answering instantly gives 100 % of points.
 * - Answering at the very end gives 50 % of points.
 * - Wrong answers always get 0.
 */

export function calculateScore(
  basePoints: number,
  timeTaken: number,
  timeLimit: number,
  isCorrect: boolean
): number {
  if (!isCorrect) return 0;

  const timeBonus = Math.max(0.5, 1 - (timeTaken / timeLimit) * 0.5);
  return Math.round(basePoints * timeBonus);
}
