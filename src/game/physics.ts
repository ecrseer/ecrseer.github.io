import { WORLD_HEIGHT } from './layout'
import { TOAST_COLORS } from './artwork'
import type { Control, GameState } from './types'

export const MAX_SHOTS = 48
export const MAX_BURSTS = 12
export const MAX_EXPLOSIONS = 12
export const EXPLOSION_DURATION = .45
const good = ['200 OK', '201 Created', 'JWT generated', 'AuthToken enviado', 'Cache HIT', 'Query executed', 'Transaction committed', 'Message published', 'Request validated', 'Build successful']
const bad = ['401 Unauthorized', '403 Forbidden', '429 Too Many Requests', '500 Internal Server Error', '503 Service Unavailable', 'Token expired', 'Database unavailable', 'Transaction rollback', 'Connection timeout', 'Build failed']

export function circleRectCollision(cx: number, cy: number, radius: number, x: number, y: number, w: number, h: number): boolean {
  const nx = Math.max(x, Math.min(cx, x + w)), ny = Math.max(y, Math.min(cy, y + h))
  return (cx - nx) ** 2 + (cy - ny) ** 2 <= radius ** 2
}
const shotHalfHeight = 5
export const REVEAL_INTERVAL = 10

function hitsResume(y: number, top: number): boolean {
  return top > 0 && y - shotHalfHeight < top
}
export function nextGroupSize(total: number, revealed: number): number {
  const remaining = Math.max(0, total - revealed)
  if (remaining <= 1) return remaining
  const progress = revealed / (total - 1)
  return progress < .45 ? 3 : progress < .9 ? 2 : 1
}

function createGroup(width: number, top: number, total: number, revealed: number): GameState['enemies'] {
  const count = nextGroupSize(total, revealed)
  const speed = 24 + Math.min(18, revealed * 2)
  return Array.from({ length: count }, (_, index) => ({
    x: width * (index + 1) / (count + 1),
    y: top + 30 + (index % 2) * 22,
    alive: true,
    phase: index * 1.7,
    speed: speed + (index % 2) * 4,
  }))
}

export function createGameState(width: number, total: number): GameState {
  return {
    width, height: WORLD_HEIGHT, top: 0, total, revealed: 0, playerX: width / 2, playerY: WORLD_HEIGHT - 42,
    enemies: createGroup(width, 0, total, 0),
    shots: [], bursts: [], explosions: [], keys: new Set(), virtual: new Set(), lives: 5, invulnerable: 0,
    fireTimer: 0, clock: 0, hostileCount: 0, greenCount: 0, damageCount: 0, revealTimer: REVEAL_INTERVAL, result: null, lastFrame: 0, animationFrame: 0,
  }
}

function burst(s: GameState, x: number, y: number, text: string, color: string): void {
  if (s.bursts.length >= MAX_BURSTS) s.bursts.shift()
  s.bursts.push({ x, y, age: 0, duration: .95, text, color, vx: (Math.random() - .5) * 18, vy: -24 })
}
function explode(s: GameState, x: number, y: number, size: number): void {
  if (s.explosions.length >= MAX_EXPLOSIONS) s.explosions.shift()
  s.explosions.push({ x, y, age: 0, size })
}
function damage(s: GameState): void {
  explode(s, s.playerX, s.playerY, .8)
  s.lives--; burst(s, s.playerX, s.playerY, bad[s.damageCount++ % bad.length], TOAST_COLORS.bad); s.invulnerable = 1.25
  if (s.lives <= 0) s.result = 'gameover'
}
function movePlayer(s: GameState, dt: number): void {
  const active = (c: Control) => s.keys.has(c) || s.virtual.has(c)
  s.playerX += (Number(active('right')) - Number(active('left'))) * 260 * dt
  s.playerY += (Number(active('down')) - Number(active('up'))) * 240 * dt
  s.playerX = Math.max(17, Math.min(s.width - 17, s.playerX))
  s.playerY = Math.max(s.top + 19, Math.min(s.height - 18, s.playerY))
  s.fireTimer -= dt
  if (active('fire') && s.fireTimer <= 0 && s.shots.length < MAX_SHOTS) {
    s.shots.push({ x: s.playerX, y: s.playerY - 13, vy: -390, hostile: false, variant: 0 }); s.fireTimer = .19
  }
}
export function setResumeBoundary(s: GameState, top: number): void {
  s.top = top
  if (s.result === 'complete') {
    s.playerX = s.width * .22
    s.playerY = (s.top + s.height) / 2 - 8
    return
  }
  if (top <= 0) return
  s.shots = s.shots.filter(shot => !hitsResume(shot.y, s.top))
  for (const enemy of s.enemies) if (enemy.alive && enemy.y - 7 < s.top) enemy.y = s.top + 8
  for (const message of s.bursts) message.y = Math.max(s.top + 25, message.y)
  s.playerY = Math.min(s.height - 18, Math.max(s.playerY, s.top + 22))
}
export function stepGame(s: GameState, delta: number, onProgress: (revealed: number) => void, onComplete: () => void, activeDelta = delta): void {
  if (s.result || s.total === 0) return
  const dt = Math.min(Math.max(delta, 0), .05)
  const elapsed = Math.max(0, activeDelta)
  let validHit = false
  s.clock += dt
  s.invulnerable = Math.max(0, s.invulnerable - dt)
  movePlayer(s, dt)
  const corridor = Math.max(1, s.height - s.top)
  const rate = Math.max(.22, Math.min(1.15, corridor / s.height))
  for (const e of s.enemies) if (e.alive) {
    e.phase += dt * 1.5; e.x += Math.sin(e.phase) * 22 * dt; e.y += e.speed * rate * dt
    if (e.x < 14) e.x = 14; if (e.x > s.width - 14) e.x = s.width - 14
    if (e.y > s.height + 12) { e.y = s.top + 27; e.x = 20 + Math.random() * Math.max(1, s.width - 40) }
    if (s.invulnerable <= 0 && circleRectCollision(e.x, e.y, 7, s.playerX - 11, s.playerY - 9, 22, 18)) { e.y = s.top + 26; damage(s) }
  }
  // Cap incoming shots to keep the final corridor readable.
  if (s.shots.filter(x => x.hostile).length < 2 && s.enemies.some(e => e.alive) && Math.random() < dt * (.28 + s.revealed * .025)) {
    const e = s.enemies.find(x => x.alive); if (e) s.shots.push({ x: e.x, y: e.y + 7, vy: 125 + s.revealed * 5, hostile: true, variant: s.hostileCount++ })
  }
  for (let i = s.shots.length - 1; i >= 0; i--) {
    const q = s.shots[i], steps = Math.max(1, Math.ceil(Math.abs(q.vy * dt) / 4)), part = q.vy * dt / steps
    let removed = false
    for (let j = 0; j < steps; j++) {
      q.y += part
      if (hitsResume(q.y, s.top) || q.y > s.height + 8 || q.y < -8) { removed = true; break }
      if (!q.hostile) {
        const e = s.enemies.find(x => x.alive && circleRectCollision(q.x, q.y, 3, x.x - 9, x.y - 7, 18, 15))
        if (e) { validHit = true; s.revealTimer = REVEAL_INTERVAL; e.alive = false; explode(s, e.x, e.y, 1); burst(s, e.x, e.y, good[s.greenCount++ % good.length], TOAST_COLORS.good); removed = true; break }
      } else if (!s.invulnerable && circleRectCollision(q.x, q.y, 4, s.playerX - 10, s.playerY - 8, 20, 16)) {
        damage(s); removed = true; break
      }
    }
    if (removed) s.shots.splice(i, 1)
  }
  for (let i = s.bursts.length - 1; i >= 0; i--) { const b = s.bursts[i]; b.age += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.age >= b.duration) s.bursts.splice(i, 1) }
  for (let i = s.explosions.length - 1; i >= 0; i--) { s.explosions[i].age += dt; if (s.explosions[i].age >= EXPLOSION_DURATION) s.explosions.splice(i, 1) }
  if (s.result) return
  if (!validHit) s.revealTimer -= elapsed
  if (s.revealTimer <= 1e-9 && s.revealed < s.total) {
    s.revealTimer = REVEAL_INTERVAL
    s.revealed++
    onProgress(s.revealed)
    if (s.revealed >= s.total) { s.result = 'complete'; s.enemies = []; s.shots = []; s.bursts = []; s.explosions = []; s.invulnerable = 0; s.playerX = s.width / 2; s.playerY = s.height - 42; onComplete(); return }
  }
  // The next finite wave waits until every craft in the current group is destroyed.
  if (s.enemies.every(e => !e.alive)) {
    s.enemies = createGroup(s.width, s.top, s.total, s.revealed)
  }
}
