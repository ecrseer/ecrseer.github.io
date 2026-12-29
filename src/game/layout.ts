export const WORLD_HEIGHT = 640

const firstRevealedShare = 0.22
const revealedShare = 0.56
const finalReadingShare = 0.82

export function playableTop(revealed: number, total: number): number {
  if (revealed <= 0 || total <= 0) return 0
  if (revealed >= total) return finalReadingShare
  const growth = (revealed - 1) / Math.max(1, total - 2)
  return firstRevealedShare + (revealedShare - firstRevealedShare) * growth
}
