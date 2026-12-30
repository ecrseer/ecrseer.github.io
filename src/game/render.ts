import { artworkOf, TOAST_COLORS, type ArtworkName } from './artwork'
import { EXPLOSION_DURATION } from './physics'
import type { GameState } from './types'


const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const explosionFrames = 6

function drawSprite(ctx: CanvasRenderingContext2D, name: ArtworkName, x: number, y: number, scale: number, size = 1): void {
  const art = artworkOf(name)
  if (!art) return
  const width = art.width * size / scale, height = art.height * size / scale
  ctx.drawImage(art.bitmap, x - width / 2, y - height / 2, width, height)
}

function drawScrollingLayer(ctx: CanvasRenderingContext2D, name: ArtworkName, s: GameState, scale: number, secondsPerTile: number, stretched = false): void {
  const art = artworkOf(name)
  if (!art) return
  const tileWidth = stretched ? s.width : art.width / scale, tileHeight = art.height / scale
  const offset = reducedMotion.matches ? 0 : (s.clock / secondsPerTile % 1) * tileHeight
  const centeredX = (s.width - tileWidth) / 2
  const firstX = centeredX - Math.ceil(Math.max(0, centeredX) / tileWidth) * tileWidth
  for (let y = offset - tileHeight; y < s.height; y += tileHeight)
    for (let x = firstX; x < s.width; x += tileWidth) ctx.drawImage(art.bitmap, x, y, tileWidth + .5, tileHeight + .5)
}

function drawShip(ctx: CanvasRenderingContext2D, s: GameState, scale: number): void {
  const thruster = artworkOf('thruster')
  if (thruster) {
    const frameWidth = thruster.bitmap.width / 2
    const frame = reducedMotion.matches ? 0 : Math.floor(s.clock / .08) % 2
    for (const offsetX of [-24, 12])
      ctx.drawImage(thruster.bitmap, frame * frameWidth, 0, frameWidth, thruster.bitmap.height,
        s.playerX + offsetX / scale, s.playerY + 21 / scale, 12 / scale, 24 / scale)
  }
  drawSprite(ctx, 'ship', s.playerX, s.playerY, scale)
}

function drawExplosions(ctx: CanvasRenderingContext2D, s: GameState, scale: number): void {
  const art = artworkOf('explosion')
  if (!art) return
  const frameWidth = art.bitmap.width / explosionFrames
  for (const explosion of s.explosions) {
    const frame = Math.min(explosionFrames - 1, Math.floor(explosion.age / EXPLOSION_DURATION * explosionFrames))
    const side = art.height * explosion.size / scale
    ctx.drawImage(art.bitmap, frame * frameWidth, 0, frameWidth, art.bitmap.height, explosion.x - side / 2, explosion.y - side / 2, side, side)
  }
}

function drawToasts(ctx: CanvasRenderingContext2D, s: GameState, scale: number): void {
  const fontSize = 14 / scale, paddingX = 8 / scale, height = 26 / scale
  ctx.font = `700 ${fontSize}px "Chakra Petch", system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = 2 / scale
  for (const toast of s.bursts) {
    const width = ctx.measureText(toast.text).width + paddingX * 2
    const x = Math.max(width / 2 + 2, Math.min(s.width - width / 2 - 2, toast.x))
    const y = Math.max(s.top + height / 2 + 2, Math.min(s.height - height / 2 - 2, toast.y))
    ctx.globalAlpha = Math.max(0, Math.min(1, (1 - toast.age / toast.duration) * 5))
    ctx.fillStyle = TOAST_COLORS.background
    ctx.fillRect(x - width / 2, y - height / 2, width, height)
    ctx.strokeStyle = toast.color
    ctx.strokeRect(x - width / 2, y - height / 2, width, height)
    ctx.fillStyle = toast.color
    ctx.fillText(toast.text, x, y)
  }
  ctx.globalAlpha = 1
}

export function renderGame(ctx: CanvasRenderingContext2D, s: GameState, scale: number): void {
  ctx.clearRect(0, 0, s.width, s.height)
  drawScrollingLayer(ctx, 'stars', s, scale, 50)
  drawScrollingLayer(ctx, 'platforms', s, scale, 22)
  drawScrollingLayer(ctx, 'pipes', s, scale, .8, true)
  for (const shot of s.shots) {
    if (shot.hostile) drawSprite(ctx, shot.variant % 2 ? 'purpleBullet' : 'pinkBullet', shot.x, shot.y, scale)
    else for (const offsetX of [-8, 8]) drawSprite(ctx, 'playerShot', shot.x + offsetX / scale, shot.y, scale)
  }
  for (const enemy of s.enemies) if (enemy.alive) drawSprite(ctx, 'drone', enemy.x, enemy.y, scale)
  if (!s.invulnerable || Math.floor(s.invulnerable * 12) % 2 === 0) drawShip(ctx, s, scale)
  drawExplosions(ctx, s, scale)
  drawToasts(ctx, s, scale)
}
