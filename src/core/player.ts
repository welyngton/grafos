// Reprodutor de passos.
//
// Inspirado no módulo step.c do programa Grafo, usado no trabalho original:
// lá cada chamada a AddStep() guardava uma cópia do grafo e o usuário
// navegava com "primeiro / anterior / próximo / último". Aqui cada algoritmo
// gera uma lista de quadros (Frame) e o Player permite navegar ou reproduzir.

export interface Frame {
  /** Linha(s) do pseudocódigo destacadas neste passo (base 0). */
  line?: number | number[];
  /** Explicação do passo, exibida ao usuário. */
  msg: string;
}

export class Player<F extends Frame> {
  frames: F[] = [];
  idx = 0;
  private timer = 0;
  private playing = false;
  private delay = 900;

  private btnPlay: HTMLButtonElement;
  private range: HTMLInputElement;
  private counter: HTMLSpanElement;
  private keyHandler: (e: KeyboardEvent) => void;

  constructor(container: HTMLElement, private onShow: (f: F, i: number, animate: boolean) => void) {
    container.classList.add('player');
    container.innerHTML = `
      <div class="player-buttons">
        <button data-a="first" title="Primeiro passo (Home)" aria-label="Primeiro passo">⏮</button>
        <button data-a="prev" title="Passo anterior (←)" aria-label="Passo anterior">◀</button>
        <button data-a="play" class="primary" title="Reproduzir / pausar (espaço)" aria-label="Reproduzir">▶</button>
        <button data-a="next" title="Próximo passo (→)" aria-label="Próximo passo">▶|</button>
        <button data-a="last" title="Último passo (End)" aria-label="Último passo">⏭</button>
      </div>
      <input type="range" class="player-range" min="0" max="0" value="0" aria-label="Linha do tempo" />
      <span class="player-counter">0 / 0</span>
      <label class="player-speed" title="Velocidade">🐢<input type="range" min="0" max="100" value="50" aria-label="Velocidade" />🐇</label>
    `;
    this.btnPlay = container.querySelector('[data-a=play]')!;
    this.range = container.querySelector('.player-range')!;
    this.counter = container.querySelector('.player-counter')!;
    const speed = container.querySelector<HTMLInputElement>('.player-speed input')!;

    container.querySelectorAll<HTMLButtonElement>('button').forEach((b) =>
      b.addEventListener('click', () => this.action(b.dataset.a!)),
    );
    this.range.addEventListener('input', () => {
      this.pause();
      this.show(Number(this.range.value), true);
    });
    speed.addEventListener('input', () => {
      // 0 → 2000 ms, 100 → 150 ms por passo
      const v = Number(speed.value) / 100;
      this.delay = Math.round(2000 * Math.pow(150 / 2000, v));
    });
    speed.dispatchEvent(new Event('input'));

    this.keyHandler = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
      if (!this.frames.length) return;
      const map: Record<string, string> = { ArrowLeft: 'prev', ArrowRight: 'next', Home: 'first', End: 'last', ' ': 'play' };
      const a = map[e.key];
      if (a) {
        e.preventDefault();
        this.action(a);
      }
    };
    document.addEventListener('keydown', this.keyHandler);
  }

  get stepDelay() {
    return this.delay;
  }

  load(frames: F[], autoplay = true) {
    this.pause();
    this.frames = frames;
    this.range.max = String(Math.max(0, frames.length - 1));
    this.show(0, true);
    if (autoplay && frames.length > 1) this.play();
  }

  show(i: number, animate: boolean) {
    if (!this.frames.length) {
      this.counter.textContent = '0 / 0';
      return;
    }
    this.idx = Math.max(0, Math.min(this.frames.length - 1, i));
    this.range.value = String(this.idx);
    this.counter.textContent = `Passo ${this.idx + 1} / ${this.frames.length}`;
    this.onShow(this.frames[this.idx], this.idx, animate);
  }

  private action(a: string) {
    switch (a) {
      case 'first': this.pause(); this.show(0, true); break;
      case 'prev': this.pause(); this.show(this.idx - 1, true); break;
      case 'next': this.pause(); this.show(this.idx + 1, true); break;
      case 'last': this.pause(); this.show(this.frames.length - 1, true); break;
      case 'play': this.playing ? this.pause() : this.play(); break;
    }
  }

  play() {
    if (!this.frames.length) return;
    if (this.idx >= this.frames.length - 1) this.show(0, true);
    this.playing = true;
    this.btnPlay.textContent = '⏸';
    this.btnPlay.setAttribute('aria-label', 'Pausar');
    const step = () => {
      if (!this.playing) return;
      if (this.idx >= this.frames.length - 1) return this.pause();
      this.show(this.idx + 1, true);
      this.timer = window.setTimeout(step, this.delay);
    };
    this.timer = window.setTimeout(step, this.delay);
  }

  pause() {
    this.playing = false;
    clearTimeout(this.timer);
    this.btnPlay.textContent = '▶';
    this.btnPlay.setAttribute('aria-label', 'Reproduzir');
  }

  destroy() {
    this.pause();
    document.removeEventListener('keydown', this.keyHandler);
  }
}
