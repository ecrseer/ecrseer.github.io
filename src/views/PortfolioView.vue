<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useGame } from '../composables/useGame'
import { playableTop } from '../game/layout'
import { getResumeBlocks } from '../services/resume'
import { getProfile } from '../services/portfolio'
import type { Profile } from '../types/portfolio'
import type { ResumeBlock } from '../types/resume'

const controls = [
  { control: 'left', label: 'Mover para a esquerda', text: '←' },
  { control: 'right', label: 'Mover para a direita', text: '→' },
  { control: 'up', label: 'Mover para cima', text: '↑' },
  { control: 'down', label: 'Mover para baixo', text: '↓' },
] as const
const notices = ['ACHIEVEMENT UNLOCKED', 'MODULE DEPLOYED', 'EXPERIENCE LOADED']
const canvas = ref<HTMLCanvasElement | null>(null)
const resumeLayer = ref<HTMLElement | null>(null)
const touchCapable = ref(false)
const blocks = ref<ResumeBlock[]>([])
const profile = ref<Profile>()
const error = ref(false)
const notice = ref('')
let noticeIndex = 0
const pointerControls = new Map<number, typeof controls[number]['control'] | 'fire'>()
const total = computed(() => blocks.value.length)
const { status, lives, maxLives, revealed, remainingSeconds, start, pause, restart, setControl, clearControls } = useGame(canvas, total)
let noticeTimer = 0
const completeMode = computed(() => status.value === 'complete')
const occupiedShare = computed(() => `${playableTop(revealed.value, total.value) * 100}%`)
const progress = computed(() => total.value ? Math.round(revealed.value / total.value * 100) : 0)

onMounted(async () => {
  touchCapable.value = navigator.maxTouchPoints > 0
  try {
    const [resume, person] = await Promise.all([getResumeBlocks(), getProfile()])
    blocks.value = resume
    profile.value = person
  } catch {
    error.value = true
  }
})
onBeforeUnmount(() => window.clearTimeout(noticeTimer))
watch(status, value => { if (value !== 'playing') releaseAll() })
watch(revealed, async (value, previous) => {
  if (value <= previous) return
  await nextTick()
  const newestBlock = resumeLayer.value?.querySelector<HTMLElement>('.resume-block:last-child')
  if (resumeLayer.value) resumeLayer.value.scrollTop = value >= total.value ? 0 : newestBlock?.offsetTop ?? 0
})
watch(revealed, (value, previous) => {
  if (value <= previous || value >= total.value) return
  notice.value = `${notices[noticeIndex++ % notices.length]} · ${blocks.value[value - 1]?.title ?? ''}`
  window.clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => { notice.value = '' }, 2100)
})
watch(completeMode, value => {
  if (!value) return
  notice.value = '200 OK — RESUME COMPLETE'
  window.clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => { notice.value = '' }, 3200)
  void nextTick(() => resumeLayer.value?.focus({ preventScroll: true }))
})

function focusAndStart() {
  if (!total.value) return
  start()
  canvas.value?.focus({ preventScroll: true })
}
function begin(control: typeof controls[number]['control'] | 'fire', event: PointerEvent) {
  if (status.value !== 'playing' || !(event.currentTarget instanceof HTMLElement)) return
  event.currentTarget.setPointerCapture(event.pointerId)
  pointerControls.set(event.pointerId, control)
  setControl(control, true)
}
function end(event: PointerEvent) {
  const control = pointerControls.get(event.pointerId)
  if (!control) return
  pointerControls.delete(event.pointerId)
  if (![...pointerControls.values()].includes(control)) setControl(control, false)
}
function releaseAll() {
  pointerControls.clear()
  clearControls()
}
function restartFlight() {
  window.clearTimeout(noticeTimer)
  notice.value = ''
  noticeIndex = 0
  releaseAll()
  if (resumeLayer.value) resumeLayer.value.scrollTop = 0
  restart()
  void nextTick(() => canvas.value?.focus({ preventScroll: true }))
}
function togglePause() {
  if (status.value === 'playing') pause()
  else focusAndStart()
}
</script>

<template>
  <main class="resume-shell" :class="{ 'is-complete': completeMode, 'has-touch': touchCapable }">
    <section class="resume-console" aria-label="Currículo interativo de Gabriel Couto">
      <header class="console-head">
        <div class="identity">
          <span class="identity-mark" aria-hidden="true">GC</span>
          <div><h1>{{ profile?.name ?? 'Gabriel Couto' }}</h1><small>DESENVOLVEDOR FULL STACK</small></div>
        </div>
        <div v-if="!completeMode" class="game-hud">
          <span class="hud-progress"><small>CURRÍCULO</small><b>{{ String(revealed).padStart(2, '0') }}/{{ String(total).padStart(2, '0') }}</b><i><em :style="{ width: `${progress}%` }"></em></i></span>
          <span class="hud-timer" aria-label="Próximo BLOC">
            <small>PRÓXIMO BLOC</small><b>{{ remainingSeconds }}<span aria-hidden="true"> s</span></b>
          </span>
          <span class="hud-lives"><small>VIDAS</small><b>{{ lives }}<span>/{{ maxLives }}</span></b></span>
        </div>
        <div v-else class="complete-label"><span aria-hidden="true">✓</span> Currículo completo</div>
      </header>

      <div class="stage-frame">
        <div id="resume-stage" class="stage">
          <canvas ref="canvas" :tabindex="completeMode ? -1 : 0" :aria-hidden="completeMode" aria-label="Jogo de nave para revelar o currículo. Setas ou WASD movem, espaço dispara e Escape pausa."></canvas>
          <div v-show="revealed" ref="resumeLayer" class="resume-layer" :class="{ 'resume-layer-complete': completeMode }"
               :style="{ height: occupiedShare }" tabindex="0" aria-label="Currículo de Gabriel Couto" @keydown.esc="pause">
            <article v-for="(block, index) in blocks.slice(0, revealed)" :key="block.id" class="resume-block">
              <div class="block-inner">
                <div class="block-kicker">{{ block.category }}</div>
                <h2>{{ block.title }}</h2>
                <p class="block-summary">{{ block.summary }}</p>
                <template v-if="completeMode">
                  <div v-for="(entry, entryIndex) in block.entries ?? []" :key="`${block.id}-${entryIndex}`" class="resume-entry">
                    <h3 v-if="entry.title">{{ entry.title }}</h3><p v-if="entry.meta" class="entry-meta">{{ entry.meta }}</p>
                    <p v-if="entry.description">{{ entry.description }}</p>
                    <ul v-if="entry.bullets?.length"><li v-for="bullet in entry.bullets" :key="bullet">{{ bullet }}</li></ul>
                  </div>
                  <ul v-if="block.technologies?.length" class="technology-list"><li v-for="technology in block.technologies" :key="technology">{{ technology }}</li></ul>
                  <div v-if="block.links?.length || index === total - 1" class="resume-contact">
                    <span>CONTATO / LINKS</span>
                    <a v-for="link in block.links ?? []" :key="link.url" :href="link.url" target="_blank" rel="noopener noreferrer">{{ link.label }} ↗</a>
                    <a v-for="social in index === total - 1 ? profile?.socials ?? [] : []" :key="social.url" :href="social.url" target="_blank" rel="noopener noreferrer">{{ social.label }} ↗</a>
                  </div>
                </template>
              </div>
            </article>
          </div>
          <div v-if="notice" class="stage-notice" role="status"
               :style="{ top: `calc(${occupiedShare} + 8px)` }">
            {{ notice }}
          </div>
          <div v-if="error" class="stage-message" role="alert">
            <span class="danger">Currículo indisponível</span>
            <p>Recarregue a página para tentar novamente.</p>
          </div>
          <div v-else-if="status === 'idle'" class="stage-message">
            <span class="flight-title">Rota de Carreira</span>
            <p>Passe 10 segundos sem acertar um inimigo para revelar um BLOC.</p>
            <button type="button" :disabled="!total" @click="focusAndStart">INICIAR VOO <b aria-hidden="true">↗</b></button>
          </div>
          <div v-else-if="status === 'paused'" class="stage-message" :style="{ top: occupiedShare }">
            <span>Voo pausado</span>
            <button type="button" @click="focusAndStart">CONTINUAR <b aria-hidden="true">↗</b></button>
          </div>
          <div v-else-if="status === 'gameover'" class="stage-message" :style="{ top: occupiedShare }">
            <span class="danger">Fim de voo</span>
            <button type="button" @click="restartFlight">JOGAR DE NOVO <b aria-hidden="true">↻</b></button>
          </div>
        </div>
      </div>

      <footer class="console-foot">
        <div class="control-hint"><span class="hint-glyph">⌘</span><span>SETAS / WASD <i>MOVER</i></span><span class="hint-divider"></span><span>ESPAÇO <i>DISPARAR</i></span><span class="hint-divider"></span><span>ESC <i>PAUSA</i></span></div>
        <div class="touch-pad" aria-label="Controles de movimento por toque" @contextmenu.prevent>
          <button v-for="item in controls" :key="item.control" type="button" :aria-label="item.label" :disabled="status !== 'playing'"
                  @pointerdown.prevent="begin(item.control, $event)" @pointerup="end" @pointercancel="end" @lostpointercapture="end">{{ item.text }}</button>
          <button class="fire-control" type="button" aria-label="Disparar" :disabled="status !== 'playing'" @pointerdown.prevent="begin('fire', $event)" @pointerup="end" @pointercancel="end" @lostpointercapture="end">DISPARAR</button>
        </div>
        <div class="foot-actions">
          <button v-if="status === 'playing'" type="button" @click="togglePause">PAUSAR</button>
          <button v-else-if="status === 'paused'" type="button" @click="focusAndStart">CONTINUAR</button>
          <button v-if="completeMode" class="play-again" type="button" @click="restartFlight">VOLTAR A JOGAR <span aria-hidden="true">↻</span></button>
          <button v-else-if="status !== 'idle'" type="button" @click="restartFlight">REINICIAR</button>
        </div>
      </footer>
    </section>
  </main>
</template>
