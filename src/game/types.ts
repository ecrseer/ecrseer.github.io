export type GameStatus = 'idle' | 'playing' | 'paused' | 'gameover' | 'complete'
export type Control = 'left' | 'right' | 'up' | 'down' | 'fire'
export interface Shot { x: number; y: number; vy: number; hostile: boolean; variant: number }
export interface Explosion { x: number; y: number; age: number; size: number }
export interface Enemy { x: number; y: number; alive: boolean; phase: number; speed: number }
export interface Burst { x: number; y: number; age: number; duration: number; text: string; color: string; vx: number; vy: number }
export interface GameState {
  width: number; height: number; top: number; total: number; revealed: number
  playerX: number; playerY: number; enemies: Enemy[]; shots: Shot[]; bursts: Burst[]; explosions: Explosion[]
  keys: Set<Control>; virtual: Set<Control>; lives: number; invulnerable: number
  fireTimer: number; clock: number; hostileCount: number; greenCount: number; damageCount: number
  revealTimer: number
  result: 'gameover' | 'complete' | null; lastFrame: number; animationFrame: number
}
