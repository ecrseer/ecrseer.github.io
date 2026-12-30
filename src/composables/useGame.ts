import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import { WORLD_HEIGHT } from '../game/layout'
import { createGameState, REVEAL_INTERVAL, setResumeBoundary, stepGame } from '../game/physics'
import { renderGame } from '../game/render'
import { loadArtwork } from '../game/artwork'
import type { Control, GameState, GameStatus } from '../game/types'

const WORLD_WIDTH = 520
export function useGame(canvas: Ref<HTMLCanvasElement | null>, blockCount: Readonly<Ref<number>>) {
  const status = ref<GameStatus>('idle'), lives = ref(5), revealed = ref(0), remainingSeconds = ref(REVEAL_INTERVAL)
  const maxLives = 5
  let state: GameState | null = null, ctx: CanvasRenderingContext2D | null = null
  let pxw = 0, pxh = 0, scale = 1, observer: ResizeObserver | undefined, remove: (() => void) | undefined
  function draw() { if (!ctx || !state || !pxw || !pxh) return; ctx.setTransform(pxw / state.width, 0, 0, pxh / WORLD_HEIGHT, 0, 0); renderGame(ctx, state, scale) }
  let resumeCssHeight = 0
  function applyResumeBoundary() {
    const height = canvas.value?.clientHeight
    if (state && height) setResumeBoundary(state, resumeCssHeight / height * WORLD_HEIGHT)
  }
  function setResumeHeight(cssHeight: number) { resumeCssHeight = cssHeight; applyResumeBoundary(); draw() }
  function resize() {
    const el = canvas.value; if (!el || !ctx) return
    const box = el.getBoundingClientRect(); if (box.width <= 0 || box.height <= 0) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2); pxw = Math.round(box.width * dpr); pxh = Math.round(box.height * dpr)
    scale = box.height / WORLD_HEIGHT
    if (el.width !== pxw) el.width = pxw; if (el.height !== pxh) el.height = pxh
    if (state) { const oldWidth = state.width; state.width = box.width / box.height * WORLD_HEIGHT; state.playerX = state.playerX / oldWidth * state.width; for (const e of state.enemies) e.x = e.x / oldWidth * state.width; for (const q of state.shots) q.x = q.x / oldWidth * state.width; for (const b of state.bursts) b.x = b.x / oldWidth * state.width; for (const x of state.explosions) x.x = x.x / oldWidth * state.width; applyResumeBoundary() }
    draw()
  }
  function clearControls() { state?.keys.clear(); state?.virtual.clear() }
  function stop() { if (state?.animationFrame) cancelAnimationFrame(state.animationFrame); if (state) state.animationFrame = 0 }
  function finish() { stop(); clearControls(); status.value = 'complete'; draw() }
  function syncTotal() {
    const total = Math.max(1, blockCount.value)
    if (!state || state.total === total) return
    state = createGameState(state?.width ?? WORLD_WIDTH, total)
    lives.value = state.lives; revealed.value = 0; remainingSeconds.value = REVEAL_INTERVAL
  }
  function tick(now: number) {
    if (!state || status.value !== 'playing') return
    if (document.hidden) { pause(); return }
    const dt = state.lastFrame ? (now - state.lastFrame) / 1000 : 0; state.lastFrame = now
    stepGame(state, dt, n => { revealed.value = n }, finish, dt)
    const seconds = Math.max(0, Math.ceil(state.revealTimer))
    if (remainingSeconds.value !== seconds) remainingSeconds.value = seconds
    if (lives.value !== state.lives) lives.value = state.lives
    if (state.result) { if (state.result === 'gameover') status.value = 'gameover'; draw(); return }
    draw(); state.animationFrame = requestAnimationFrame(tick)
  }
  function start() { if (status.value === 'playing' || status.value === 'gameover' || status.value === 'complete') return; syncTotal(); if (!state) return; canvas.value?.focus({ preventScroll: true }); status.value = 'playing'; state.lastFrame = 0; state.animationFrame = requestAnimationFrame(tick) }
  function pause() { if (status.value !== 'playing') return; status.value = 'paused'; stop(); clearControls(); draw() }
  function restart() { stop(); state = createGameState(state?.width ?? WORLD_WIDTH, Math.max(1, blockCount.value)); lives.value = state.lives; revealed.value = 0; remainingSeconds.value = REVEAL_INTERVAL; status.value = 'idle'; draw(); start() }
  function setControl(control: Control, active: boolean) { if (!state) return; if (active) state.virtual.add(control); else state.virtual.delete(control) }
  function initialize() {
    const el = canvas.value; if (!el) return
    state = createGameState(WORLD_WIDTH, Math.max(1, blockCount.value)); ctx = el.getContext('2d'); resize()
    const map = (e: KeyboardEvent): Control | null => { const k = e.key.toLowerCase(); return k === 'a' || e.key === 'ArrowLeft' ? 'left' : k === 'd' || e.key === 'ArrowRight' ? 'right' : k === 'w' || e.key === 'ArrowUp' ? 'up' : k === 's' || e.key === 'ArrowDown' ? 'down' : e.code === 'Space' ? 'fire' : null }
    const down = (e: KeyboardEvent) => { if (document.activeElement !== el) return; const c = map(e); if (c) { e.preventDefault(); state?.keys.add(c) } if (e.key === 'Escape') { e.preventDefault(); pause() } }
    const up = (e: KeyboardEvent) => { const c = map(e); if (c) state?.keys.delete(c) }
    const blur = () => pause(), visibility = () => { if (document.hidden) pause() }
    el.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', blur); document.addEventListener('visibilitychange', visibility)
    remove = () => { el.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur); document.removeEventListener('visibilitychange', visibility) }
    observer = new ResizeObserver(resize); observer.observe(el)
  }
  onMounted(() => { initialize(); void loadArtwork().then(draw) })
  watch(blockCount, () => {
    if (status.value !== 'idle') return
    syncTotal()
    draw()
  })
  onBeforeUnmount(() => { stop(); observer?.disconnect(); remove?.(); clearControls() })
  return { status, lives, maxLives, revealed, remainingSeconds, start, pause, restart, setControl, clearControls, setResumeHeight }
}
