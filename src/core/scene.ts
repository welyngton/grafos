// Renderizador SVG genérico de "cenas" (nós + arestas) com animação.
// Cada nó e aresta tem um id estável; entre dois quadros as posições são
// interpoladas, então rotações, trocas e movimentos aparecem animados.

export interface SceneNode {
  id: string;
  x: number;
  y: number;
  label: string;
  cls?: string;
  badge?: string; // texto pequeno acima/ao lado do nó
  sub?: string; // texto pequeno abaixo do nó
  shape?: 'circle' | 'rect';
}

export interface SceneEdge {
  id: string;
  a: string;
  b: string;
  cls?: string;
  label?: string;
  directed?: boolean;
}

export interface Scene {
  nodes: SceneNode[];
  edges: SceneEdge[];
  viewBox?: ViewBox;
}

export type ViewBox = [number, number, number, number];

const NS = 'http://www.w3.org/2000/svg';
export const R = 20;

interface NodeEl {
  g: SVGGElement;
  shape: SVGElement;
  text: SVGTextElement;
  badge: SVGTextElement;
  sub: SVGTextElement;
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  removing: boolean;
  kind: 'circle' | 'rect';
}

interface EdgeEl {
  g: SVGGElement;
  line: SVGLineElement;
  labelBg: SVGRectElement;
  label: SVGTextElement;
  a: string;
  b: string;
  directed: boolean;
  removing: boolean;
}

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export interface SceneEvents {
  onNodeDown?: (id: string, ev: PointerEvent) => void;
  onEdgeClick?: (id: string, ev: MouseEvent) => void;
  onBackgroundClick?: (x: number, y: number, ev: MouseEvent) => void;
}

export class SceneRenderer {
  readonly svg: SVGSVGElement;
  private gEdges: SVGGElement;
  private gNodes: SVGGElement;
  private nodes = new Map<string, NodeEl>();
  private edges = new Map<string, EdgeEl>();
  private vb: ViewBox = [0, 0, 800, 480];
  private vbFrom: ViewBox = [0, 0, 800, 480];
  private vbTo: ViewBox = [0, 0, 800, 480];
  private raf = 0;
  duration = 450;
  events: SceneEvents = {};
  minView: [number, number] = [320, 220];

  constructor(container: HTMLElement) {
    this.svg = el('svg', { class: 'scene', preserveAspectRatio: 'xMidYMid meet' });
    const defs = el('defs');
    for (const [id, cls] of [
      ['arrow', 'arrowhead'],
      ['arrow-tree', 'arrowhead tree'],
    ]) {
      const m = el('marker', { id: `${id}`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 11, markerHeight: 11, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' });
      m.appendChild(el('path', { d: 'M0,0 L10,5 L0,10 z', class: cls }));
      defs.appendChild(m);
    }
    this.svg.appendChild(defs);
    this.gEdges = el('g', { class: 'edges' });
    this.gNodes = el('g', { class: 'nodes' });
    this.svg.append(this.gEdges, this.gNodes);
    container.appendChild(this.svg);
    this.applyViewBox();

    this.svg.addEventListener('click', (ev) => {
      if (ev.target === this.svg && this.events.onBackgroundClick) {
        const p = this.toSvgPoint(ev);
        this.events.onBackgroundClick(p.x, p.y, ev);
      }
    });
  }

  toSvgPoint(ev: { clientX: number; clientY: number }): { x: number; y: number } {
    const pt = this.svg.createSVGPoint();
    pt.x = ev.clientX;
    pt.y = ev.clientY;
    const m = this.svg.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const r = pt.matrixTransform(m.inverse());
    return { x: r.x, y: r.y };
  }

  private applyViewBox() {
    this.svg.setAttribute('viewBox', this.vb.map((n) => n.toFixed(2)).join(' '));
  }

  private computeViewBox(scene: Scene): ViewBox {
    if (scene.viewBox) return scene.viewBox;
    if (!scene.nodes.length) return [0, 0, this.minView[0], this.minView[1]];
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const n of scene.nodes) {
      x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y);
      x1 = Math.max(x1, n.x); y1 = Math.max(y1, n.y);
    }
    const pad = 46;
    x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
    let w = x1 - x0, h = y1 - y0;
    if (w < this.minView[0]) { x0 -= (this.minView[0] - w) / 2; w = this.minView[0]; }
    if (h < this.minView[1]) { y0 -= (this.minView[1] - h) / 2; h = this.minView[1]; }
    return [x0, y0, w, h];
  }

  render(scene: Scene, animate = true) {
    cancelAnimationFrame(this.raf);
    const dur = animate ? this.duration : 0;
    const seenN = new Set<string>();
    const seenE = new Set<string>();

    for (const n of scene.nodes) {
      seenN.add(n.id);
      let ne = this.nodes.get(n.id);
      const kind = n.shape ?? 'circle';
      if (ne && ne.kind !== kind) {
        ne.g.remove();
        this.nodes.delete(n.id);
        ne = undefined;
      }
      if (!ne) {
        const g = el('g', { class: 'node entering' });
        const shape = kind === 'rect'
          ? el('rect', { x: -R, y: -R, width: 2 * R, height: 2 * R, rx: 5 })
          : el('circle', { r: R });
        const text = el('text', { class: 'node-label', 'text-anchor': 'middle', dy: '0.35em' });
        const badge = el('text', { class: 'node-badge', 'text-anchor': 'start', x: R * 0.72, y: -R * 0.82 });
        const sub = el('text', { class: 'node-sub', 'text-anchor': 'middle', y: R + 15 });
        g.append(shape, text, badge, sub);
        g.addEventListener('pointerdown', (ev) => this.events.onNodeDown?.(n.id, ev));
        this.gNodes.appendChild(g);
        ne = { g, shape, text, badge, sub, x: n.x, y: n.y, fromX: n.x, fromY: n.y, toX: n.x, toY: n.y, removing: false, kind };
        this.nodes.set(n.id, ne);
        requestAnimationFrame(() => g.classList.remove('entering'));
      }
      ne.removing = false;
      ne.fromX = ne.x; ne.fromY = ne.y;
      ne.toX = n.x; ne.toY = n.y;
      ne.g.setAttribute('class', `node ${n.cls ?? ''}${ne.g.classList.contains('entering') ? ' entering' : ''}`);
      ne.text.textContent = n.label;
      ne.badge.textContent = n.badge ?? '';
      ne.sub.textContent = n.sub ?? '';
      ne.g.dataset.id = n.id;
    }
    for (const [id, ne] of this.nodes) {
      if (!seenN.has(id)) {
        ne.removing = true;
        ne.fromX = ne.x; ne.fromY = ne.y; ne.toX = ne.x; ne.toY = ne.y;
        ne.g.classList.add('leaving');
      }
    }

    for (const e of scene.edges) {
      seenE.add(e.id);
      let ee = this.edges.get(e.id);
      if (!ee) {
        const g = el('g', { class: 'edge entering' });
        const line = el('line');
        const labelBg = el('rect', { class: 'edge-label-bg', rx: 4 });
        const label = el('text', { class: 'edge-label', 'text-anchor': 'middle', dy: '0.35em' });
        g.append(line, labelBg, label);
        g.addEventListener('click', (ev) => this.events.onEdgeClick?.(e.id, ev));
        this.gEdges.appendChild(g);
        ee = { g, line, labelBg, label, a: e.a, b: e.b, directed: !!e.directed, removing: false };
        this.edges.set(e.id, ee);
        requestAnimationFrame(() => g.classList.remove('entering'));
      }
      ee.a = e.a; ee.b = e.b; ee.directed = !!e.directed; ee.removing = false;
      ee.g.setAttribute('class', `edge ${e.cls ?? ''}${ee.g.classList.contains('entering') ? ' entering' : ''}`);
      ee.label.textContent = e.label ?? '';
      ee.labelBg.style.display = e.label ? '' : 'none';
      const tree = (e.cls ?? '').includes('tree');
      if (ee.directed) ee.line.setAttribute('marker-end', `url(#${tree ? 'arrow-tree' : 'arrow'})`);
      else ee.line.removeAttribute('marker-end');
    }
    for (const [id, ee] of this.edges) {
      if (!seenE.has(id)) {
        ee.removing = true;
        ee.g.classList.add('leaving');
      }
    }

    this.vbFrom = [...this.vb];
    this.vbTo = this.computeViewBox(scene);

    const start = performance.now();
    const tick = (now: number) => {
      const t = dur ? Math.min(1, (now - start) / dur) : 1;
      const k = ease(t);
      for (const ne of this.nodes.values()) {
        ne.x = ne.fromX + (ne.toX - ne.fromX) * k;
        ne.y = ne.fromY + (ne.toY - ne.fromY) * k;
        ne.g.setAttribute('transform', `translate(${ne.x.toFixed(2)},${ne.y.toFixed(2)})`);
      }
      for (let i = 0; i < 4; i++) this.vb[i] = this.vbFrom[i] + (this.vbTo[i] - this.vbFrom[i]) * k;
      this.applyViewBox();
      this.layoutEdges();
      if (t < 1) this.raf = requestAnimationFrame(tick);
      else this.finish();
    };
    if (dur) this.raf = requestAnimationFrame(tick);
    else tick(start);
  }

  private finish() {
    for (const [id, ne] of this.nodes) if (ne.removing) { ne.g.remove(); this.nodes.delete(id); }
    for (const [id, ee] of this.edges) if (ee.removing) { ee.g.remove(); this.edges.delete(id); }
  }

  private layoutEdges() {
    for (const ee of this.edges.values()) {
      const a = this.nodes.get(ee.a);
      const b = this.nodes.get(ee.b);
      if (!a || !b) { ee.g.style.display = 'none'; continue; }
      ee.g.style.display = '';
      const dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const ra = R, rb = ee.directed ? R + 2 : R;
      const x1 = a.x + ux * ra, y1 = a.y + uy * ra;
      const x2 = b.x - ux * rb, y2 = b.y - uy * rb;
      ee.line.setAttribute('x1', x1.toFixed(2));
      ee.line.setAttribute('y1', y1.toFixed(2));
      ee.line.setAttribute('x2', x2.toFixed(2));
      ee.line.setAttribute('y2', y2.toFixed(2));
      if (ee.label.textContent) {
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        ee.label.setAttribute('x', mx.toFixed(2));
        ee.label.setAttribute('y', my.toFixed(2));
        const w = 8 + 8 * ee.label.textContent.length;
        ee.labelBg.setAttribute('x', (mx - w / 2).toFixed(2));
        ee.labelBg.setAttribute('y', (my - 10).toFixed(2));
        ee.labelBg.setAttribute('width', String(w));
        ee.labelBg.setAttribute('height', '20');
      }
    }
  }

  /** Move um nó imediatamente (usado ao arrastar no editor). */
  moveNode(id: string, x: number, y: number) {
    const ne = this.nodes.get(id);
    if (!ne) return;
    ne.x = ne.toX = ne.fromX = x;
    ne.y = ne.toY = ne.fromY = y;
    ne.g.setAttribute('transform', `translate(${x},${y})`);
    this.layoutEdges();
  }
}
