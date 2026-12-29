import type { GameState } from './types'

export const RENDER_MARKS = { water: '#092b35', waterLine: 'rgba(105,194,199,.12)', island: '#123d42', islandEdge: '#1d6262', player: '#55dbe5', playerHighlight: '#b9fbef', enemy: '#f0a36c', enemyDark: '#a95f4c', playerShot: '#8df4ec', hostileShot: '#ff9a71', good: '#91f49a', bad: '#ff766b' } as const

export function renderGame(ctx: CanvasRenderingContext2D, s: GameState, scale: number): void {
  const { width: w, height: h, top } = s
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = RENDER_MARKS.water; ctx.fillRect(0, 0, w, h)
  // Seamless moving chart lines and sparse, procedural shoals.
  ctx.strokeStyle = RENDER_MARKS.waterLine; ctx.lineWidth = 1; ctx.beginPath()
  for (let y = -80 + s.scroll % 80; y < h; y += 80) { ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.moveTo(w * .18, y + 18); ctx.lineTo(w * .82, y + 18) }
  ctx.stroke()
  const shoals = [[.08, 38, 25], [.82, 132, 40], [.20, 262, 23], [.70, 370, 34]]
  for (const [lane, baseY, size] of shoals) {
    const x = w * lane
    for (let y = (baseY + s.scroll) % 480 - 480; y < h + 25; y += 480) {
      if (y < -25) continue
      ctx.fillStyle = RENDER_MARKS.island
      ctx.strokeStyle = RENDER_MARKS.islandEdge
      ctx.beginPath()
      ctx.moveTo(x - size, y)
      ctx.lineTo(x - size * .38, y - 11)
      ctx.lineTo(x + size * .58, y - 8)
      ctx.lineTo(x + size, y + 3)
      ctx.lineTo(x + size * .23, y + 12)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
  }
  // The single hard edge is the union boundary of every revealed full-width band.
  ctx.fillStyle = '#0b303a'; ctx.fillRect(0, 0, w, top)
  for (let y = 0; y < top; y += 13) { ctx.fillStyle = y % 26 ? '#123b43' : '#17464b'; ctx.fillRect(0, y, w, 4) }
  ctx.strokeStyle = '#57b9b7'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(w, top); ctx.stroke()
  for (const e of s.enemies) {
    if (!e.alive) continue
    ctx.save(); ctx.translate(e.x, e.y); ctx.fillStyle = RENDER_MARKS.enemy; ctx.beginPath(); ctx.ellipse(0, 0, 10, 7, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = RENDER_MARKS.enemyDark; ctx.fillRect(-14, -3, 7, 6); ctx.fillRect(7, -3, 7, 6); ctx.fillRect(-3, 5, 6, 4)
    ctx.fillStyle = '#fff0d6'; ctx.fillRect(-3, -2, 2, 2); ctx.fillRect(2, -2, 2, 2); ctx.restore()
  }
  if (!s.invulnerable || Math.floor(s.invulnerable * 12) % 2 === 0) {
    ctx.save(); ctx.translate(s.playerX, s.playerY); ctx.fillStyle = RENDER_MARKS.player
    // Original top-down propeller aircraft silhouette.
    ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(4, -7); ctx.lineTo(14, -2); ctx.lineTo(15, 2); ctx.lineTo(5, 1); ctx.lineTo(4, 8); ctx.lineTo(9, 11); ctx.lineTo(9, 13); ctx.lineTo(0, 11); ctx.lineTo(-9, 13); ctx.lineTo(-9, 11); ctx.lineTo(-4, 8); ctx.lineTo(-5, 1); ctx.lineTo(-15, 2); ctx.lineTo(-14, -2); ctx.lineTo(-4, -7); ctx.closePath(); ctx.fill()
    ctx.fillStyle = RENDER_MARKS.playerHighlight; ctx.fillRect(-2, -7, 4, 6); ctx.fillRect(-1, -17, 2, 4); ctx.restore()
  }
  for (const q of s.shots) { ctx.fillStyle = q.hostile ? RENDER_MARKS.hostileShot : RENDER_MARKS.playerShot; ctx.fillRect(q.x - 2, q.y - 5, 4, 10) }
  if (s.bursts.length) {
    const font = Math.round(Math.max(11, 11 / scale)); ctx.font = `bold ${font}px ui-monospace, monospace`; ctx.textAlign = 'center'
    for (const b of s.bursts) { const tw = ctx.measureText(b.text).width / 2 + 6; const x = Math.max(tw, Math.min(w - tw, b.x)); const y = Math.max(top + font + 3, Math.min(h - 3, b.y)); ctx.globalAlpha = Math.max(0, 1 - b.age / b.duration); ctx.fillStyle = '#071c22'; ctx.fillRect(x - tw, y - font, tw * 2, font + 4); ctx.fillStyle = b.color; ctx.fillText(b.text, x, y) }
    ctx.globalAlpha = 1
  }
}
