<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useGame } from '../composables/useGame'
import { getResumeBlocks } from '../services/resume'
import { getProfile } from '../services/portfolio'
import type { Profile } from '../types/portfolio'
import type { ResumeBlock } from '../types/resume'
import arrowUp from '../assets/ui/seta-cima.svg'
import arrowLeft from '../assets/ui/seta-esquerda.svg'
import arrowDown from '../assets/ui/seta-baixo.svg'
import arrowRight from '../assets/ui/seta-direita.svg'

const controls = [
  { control: 'up', label: 'Mover para cima', icon: arrowUp },
  { control: 'left', label: 'Mover para a esquerda', icon: arrowLeft },
  { control: 'down', label: 'Mover para baixo', icon: arrowDown },
  { control: 'right', label: 'Mover para a direita', icon: arrowRight },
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
const { status, lives, maxLives, revealed, remainingSeconds, start, pause, restart, setControl, clearControls, setResumeHeight } = useGame(canvas, total)
let noticeTimer = 0
const completeMode = computed(() => status.value === 'complete')
const hazardStripeHeight = 8
const resumeHeight = ref(0)
let resumeObserver: ResizeObserver | undefined
function scrollToNewestBlock() {
  const layer = resumeLayer.value
  if (!layer || completeMode.value) return
  layer.scrollTop = layer.querySelector<HTMLElement>('.resume-block:last-child')?.offsetTop ?? 0
}

onMounted(async () => {
  resumeObserver = new ResizeObserver(() => {
    const layerHeight = resumeLayer.value?.offsetHeight ?? 0
    resumeHeight.value = layerHeight ? layerHeight + hazardStripeHeight : 0
    setResumeHeight(resumeHeight.value)
    scrollToNewestBlock()
  })
  if (resumeLayer.value) resumeObserver.observe(resumeLayer.value)
  touchCapable.value = navigator.maxTouchPoints > 0
  try {
    const [resume, person] = await Promise.all([getResumeBlocks(), getProfile()])
    blocks.value = resume
    profile.value = person
  } catch {
    error.value = true
  }
})
onBeforeUnmount(() => { window.clearTimeout(noticeTimer); resumeObserver?.disconnect() })
watch(status, value => { if (value !== 'playing') releaseAll() })
watch(revealed, async (value, previous) => {
  if (value <= previous) return
  await nextTick()
  if (value >= total.value && resumeLayer.value) resumeLayer.value.scrollTop = 0
  else scrollToNewestBlock()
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
          <div class="identity-text"><h1>{{ profile?.name ?? 'Gabriel Couto' }}</h1><small>DESENVOLVEDOR FULL STACK</small></div>
          <div v-if="!completeMode && status !== 'idle'" class="flight-actions">
            <button v-if="status === 'playing'" type="button" aria-label="Pausar" title="Pausar" @click="togglePause"><i class="pause-icon" aria-hidden="true"></i></button>
            <button v-else-if="status === 'paused'" type="button" aria-label="Continuar" title="Continuar" @click="focusAndStart"><i class="resume-icon" aria-hidden="true"></i></button>
            <button type="button" aria-label="Reiniciar" title="Reiniciar" @click="restartFlight"><span aria-hidden="true">↻</span></button>
          </div>
        </div>
        <div v-if="!completeMode" class="game-hud">
          <span class="hud-panel hud-progress">
            <small>CURRÍCULO</small><b>{{ String(revealed).padStart(2, '0') }}/{{ String(total).padStart(2, '0') }}</b>
            <span class="segments" aria-hidden="true"><i v-for="segment in total" :key="segment" :class="{ on: segment <= revealed }"></i></span>
          </span>
          <span class="hud-panel hud-timer" aria-label="Próximo BLOC">
            <small>PRÓXIMO BLOC</small><b>{{ remainingSeconds }}<span aria-hidden="true"> s</span></b>
          </span>
          <span class="hud-panel hud-lives">
            <small>VIDAS</small><b>{{ lives }}/{{ maxLives }}</b>
            <span class="segments life" aria-hidden="true"><i v-for="segment in maxLives" :key="segment" :class="{ on: segment <= lives }"></i></span>
          </span>
        </div>
        <div v-else class="complete-label" role="status">{{ notice || 'Currículo completo' }}</div>
      </header>

      <div class="stage-frame">
        <div id="resume-stage" class="stage">
          <canvas ref="canvas" :tabindex="completeMode ? -1 : 0" :aria-hidden="completeMode" aria-label="Jogo de nave para revelar o currículo. Setas ou WASD movem, espaço dispara e Escape pausa."></canvas>
          <div class="resume-area">
          <div v-show="revealed" ref="resumeLayer" class="resume-layer" :class="{ 'resume-layer-complete': completeMode }"
               tabindex="0" aria-label="Currículo de Gabriel Couto" @keydown.esc="pause">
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
          <div v-show="revealed" class="hazard" aria-hidden="true"></div>
          </div>
          <div v-if="completeMode" class="replay-area" :style="{ top: `${resumeHeight}px` }">
            <button class="play-again arc-btn" type="button" @click="restartFlight">VOLTAR A JOGAR</button>
          </div>
          <div v-if="notice && !completeMode" class="stage-notice" role="status"
               :style="{ top: `${resumeHeight + 8}px` }">
            {{ notice }}
          </div>
          <div v-if="error" class="stage-message" role="alert">
            <span class="danger">Currículo indisponível</span>
            <p>Recarregue a página para tentar novamente.</p>
          </div>
          <div v-else-if="status === 'idle'" class="stage-message start-screen">
            <span class="flight-title">ROTA DE<br>CARREIRA</span>
            <p>Passe 10 segundos sem acertar um inimigo para revelar um BLOC.</p>
            <button class="arc-btn" type="button" :disabled="!total" @click="focusAndStart">INICIAR VOO</button>
          </div>
          <div v-else-if="status === 'paused'" class="stage-message" :style="{ top: `${resumeHeight}px` }">
            <span>Voo pausado</span>
            <button class="arc-btn" type="button" @click="focusAndStart">CONTINUAR</button>
          </div>
          <div v-else-if="status === 'gameover'" class="stage-message" :style="{ top: `${resumeHeight}px` }">
            <span class="danger">Fim de voo</span>
            <button class="arc-btn" type="button" @click="restartFlight">JOGAR DE NOVO</button>
          </div>
        </div>
      </div>

      <footer class="console-foot" :class="{ off: completeMode }">
        <div class="control-hint"><span>SETAS / WASD <i>MOVER</i></span><span>ESPAÇO <i>DISPARAR</i></span><span>ESC <i>PAUSA</i></span></div>
        <div class="touch-pad" aria-label="Controles de movimento por toque" @contextmenu.prevent>
          <div class="direction-pad">
            <button v-for="item in controls" :key="item.control" type="button" :class="`key-${item.control}`" :aria-label="item.label" :disabled="status !== 'playing'"
                    @pointerdown.prevent="begin(item.control, $event)" @pointerup="end" @pointercancel="end" @lostpointercapture="end"><img :src="item.icon" alt="" draggable="false"></button>
          </div>
          <button class="fire-control" type="button" aria-label="Disparar" :disabled="status !== 'playing'" @pointerdown.prevent="begin('fire', $event)" @pointerup="end" @pointercancel="end" @lostpointercapture="end">DISPARAR</button>
        </div>
      </footer>
    </section>
  </main>
</template>
