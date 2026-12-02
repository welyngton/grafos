// Modelo de grafo não direcionado, editor interativo e utilitários de
// desenho usados pelas páginas de busca em largura, profundidade, Dijkstra e AGM.
//
// Assim como no programa Grafo do trabalho original, os vértices são
// numerados de 0 a n-1 e a vizinhança é percorrida em ordem crescente.

import { Scene, SceneEdge, SceneNode, SceneRenderer, ViewBox } from './scene';
import { button } from './ui';

export const VIEW: ViewBox = [0, 0, 800, 480];

export interface GNode { id: number; x: number; y: number }
export interface GEdge { u: number; v: number; w: number }

export const ekey = (u: number, v: number) => (u < v ? `${u}-${v}` : `${v}-${u}`);

export class GraphModel {
  nodes: GNode[] = [];
  edges: GEdge[] = [];

  get size() { return this.nodes.length; }

  addNode(x: number, y: number): number {
    const id = this.nodes.length;
    this.nodes.push({ id, x, y });
    return id;
  }

  /** Remove um vértice e renumera os demais para manter ids 0..n-1. */
  removeNode(id: number) {
    this.nodes = this.nodes.filter((n) => n.id !== id);
    this.edges = this.edges.filter((e) => e.u !== id && e.v !== id);
    const map = new Map<number, number>();
    this.nodes.forEach((n, i) => { map.set(n.id, i); n.id = i; });
    for (const e of this.edges) { e.u = map.get(e.u)!; e.v = map.get(e.v)!; }
  }

  findEdge(u: number, v: number) {
    return this.edges.find((e) => (e.u === u && e.v === v) || (e.u === v && e.v === u));
  }

  toggleEdge(u: number, v: number, w = 1) {
    if (u === v) return;
    const e = this.findEdge(u, v);
    if (e) this.edges = this.edges.filter((x) => x !== e);
    else this.edges.push({ u: Math.min(u, v), v: Math.max(u, v), w });
  }

  /** Vizinhos de u em ordem crescente (como na matriz de adjacência). */
  neighbors(u: number): number[] {
    const r: number[] = [];
    for (const e of this.edges) {
      if (e.u === u) r.push(e.v);
      else if (e.v === u) r.push(e.u);
    }
    return r.sort((a, b) => a - b);
  }

  weight(u: number, v: number) { return this.findEdge(u, v)?.w ?? Infinity; }

  clone(): GraphModel {
    const g = new GraphModel();
    g.nodes = this.nodes.map((n) => ({ ...n }));
    g.edges = this.edges.map((e) => ({ ...e }));
    return g;
  }
}

const rw = () => 1 + Math.floor(Math.random() * 9);

/** Grafo de exemplo com 10 vértices, conexo e com ciclos. */
export function exampleGraph(): GraphModel {
  const g = new GraphModel();
  const pts = [
    [120, 240], [250, 110], [250, 370], [400, 70], [400, 240],
    [400, 410], [550, 120], [550, 340], [690, 210], [690, 400],
  ];
  pts.forEach(([x, y]) => g.addNode(x, y));
  const es: [number, number, number][] = [
    [0, 1, 4], [0, 2, 3], [1, 3, 5], [1, 4, 2], [2, 4, 6], [2, 5, 7],
    [3, 6, 4], [4, 6, 8], [4, 7, 3], [5, 7, 2], [6, 8, 6], [7, 8, 5], [7, 9, 4], [8, 9, 1],
  ];
  for (const [u, v, w] of es) g.edges.push({ u, v, w });
  return g;
}

/** Grafo aleatório conexo: árvore aleatória + arestas extras com prob. p. */
export function randomGraph(n = 9, p = 0.22): GraphModel {
  const g = new GraphModel();
  const cols = Math.ceil(Math.sqrt(n * 1.6));
  const rows = Math.ceil(n / cols);
  const cells: [number, number][] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([r, c]);
  cells.sort(() => Math.random() - 0.5);
  const cw = 680 / cols, ch = 380 / rows;
  for (let i = 0; i < n; i++) {
    const [r, c] = cells[i];
    g.addNode(60 + cw * (c + 0.5) + (Math.random() - 0.5) * cw * 0.4, 50 + ch * (r + 0.5) + (Math.random() - 0.5) * ch * 0.4);
  }
  const dist = (a: number, b: number) => Math.hypot(g.nodes[a].x - g.nodes[b].x, g.nodes[a].y - g.nodes[b].y);
  // árvore: liga cada vértice novo ao mais próximo já conectado
  const order = [...Array(n).keys()].sort(() => Math.random() - 0.5);
  for (let i = 1; i < n; i++) {
    let best = order[0];
    for (let j = 0; j < i; j++) if (dist(order[i], order[j]) < dist(order[i], best)) best = order[j];
    g.toggleEdge(order[i], best, rw());
  }
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++)
      if (!g.findEdge(a, b) && dist(a, b) < 260 && Math.random() < p) g.toggleEdge(a, b, rw());
  return g;
}

export function gridGraph(): GraphModel {
  const g = new GraphModel();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) g.addNode(160 + c * 160, 100 + r * 140);
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++) {
      const i = r * 4 + c;
      if (c < 3) g.toggleEdge(i, i + 1, rw());
      if (r < 2) g.toggleEdge(i, i + 4, rw());
    }
  return g;
}

/** Monta a cena de um grafo com classes de estado para nós e arestas. */
export function graphScene(
  g: GraphModel,
  opts: {
    nodeCls?: Record<number, string>;
    edgeCls?: Record<string, string>;
    badge?: Record<number, string>;
    weighted?: boolean;
    positions?: Record<number, { x: number; y: number }>;
    hideEdges?: (key: string) => boolean;
    directedTree?: Record<string, [number, number]>;
    selected?: number | null;
  } = {},
): Scene {
  const nodes: SceneNode[] = g.nodes.map((n) => ({
    id: `n${n.id}`,
    x: opts.positions?.[n.id]?.x ?? n.x,
    y: opts.positions?.[n.id]?.y ?? n.y,
    label: String(n.id),
    cls: `${opts.nodeCls?.[n.id] ?? ''}${opts.selected === n.id ? ' selected' : ''}`,
    badge: opts.badge?.[n.id],
  }));
  const edges: SceneEdge[] = [];
  for (const e of g.edges) {
    const k = ekey(e.u, e.v);
    if (opts.hideEdges?.(k)) continue;
    const dir = opts.directedTree?.[k];
    edges.push({
      id: `e${k}`,
      a: `n${dir ? dir[0] : e.u}`,
      b: `n${dir ? dir[1] : e.v}`,
      cls: opts.edgeCls?.[k] ?? '',
      label: opts.weighted ? String(e.w) : undefined,
      directed: !!dir,
    });
  }
  return { nodes, edges, viewBox: VIEW };
}

/**
 * Posições para desenhar uma árvore enraizada (dada por `parent`) em níveis.
 * Folhas recebem posições consecutivas e cada pai fica centrado sobre os
 * filhos. Vértices fora da árvore ficam numa faixa inferior.
 */
export function rootedLayout(n: number, parent: (number | null)[], roots: number[]): Record<number, { x: number; y: number }> {
  const children: number[][] = Array.from({ length: n }, () => []);
  parent.forEach((p, v) => { if (p !== null && p !== undefined && p >= 0) children[p].push(v); });
  children.forEach((c) => c.sort((a, b) => a - b));
  const depth: number[] = Array(n).fill(-1);
  const xs: number[] = Array(n).fill(0);
  let slot = 0;
  let maxDepth = 0;
  const visit = (v: number, d: number) => {
    depth[v] = d;
    maxDepth = Math.max(maxDepth, d);
    if (!children[v].length) { xs[v] = slot++; return; }
    for (const c of children[v]) visit(c, d + 1);
    xs[v] = (xs[children[v][0]] + xs[children[v][children[v].length - 1]]) / 2;
  };
  for (const r of roots) { visit(r, 0); slot += 0.5; }
  const out: Record<number, { x: number; y: number }> = {};
  const loose = [...Array(n).keys()].filter((v) => depth[v] < 0);
  const levels = maxDepth + 1 + (loose.length ? 1 : 0);
  const dy = Math.min(110, 400 / Math.max(1, levels - 1 || 1));
  const span = Math.max(1, slot - 1);
  const dx = Math.min(90, 700 / span);
  const width = span * dx;
  for (let v = 0; v < n; v++) {
    if (depth[v] >= 0) out[v] = { x: 400 - width / 2 + xs[v] * dx, y: 40 + depth[v] * dy };
  }
  loose.forEach((v, i) => { out[v] = { x: 400 - ((loose.length - 1) * 60) / 2 + i * 60, y: 40 + (levels - 1) * dy }; });
  return out;
}

/**
 * Editor de grafo: clique no fundo cria vértice, clique em dois vértices
 * cria/remove aresta, arrastar move, Shift+clique (ou duplo toque) apaga.
 */
export class GraphEditor {
  selected: number | null = null;
  enabled = true;
  private drag: { id: number; moved: boolean; sx: number; sy: number } | null = null;

  constructor(
    public g: GraphModel,
    readonly renderer: SceneRenderer,
    toolbar: HTMLElement,
    private redraw: () => void,
    private onChange: () => void,
    private weighted = false,
  ) {
    const presets = document.createElement('div');
    presets.className = 'group';
    presets.innerHTML = '<span class="group-label">Grafo:</span>';
    button(presets, 'Exemplo', () => this.set(exampleGraph()));
    button(presets, 'Aleatório', () => this.set(randomGraph(8 + Math.floor(Math.random() * 4))));
    button(presets, 'Grade', () => this.set(gridGraph()));
    button(presets, 'Limpar', () => this.set(new GraphModel()));
    toolbar.appendChild(presets);

    renderer.events.onBackgroundClick = (x, y) => {
      if (!this.enabled) return this.onChange();
      if (this.selected !== null) { this.selected = null; this.redraw(); return; }
      if (this.g.size >= 26) return;
      this.g.addNode(Math.round(x), Math.round(y));
      this.changed();
    };
    renderer.events.onNodeDown = (sid, ev) => {
      const id = Number(sid.slice(1));
      if (!this.enabled) { this.onChange(); }
      if (ev.shiftKey) {
        this.g.removeNode(id);
        this.selected = null;
        this.changed();
        return;
      }
      const p = renderer.toSvgPoint(ev);
      this.drag = { id, moved: false, sx: p.x, sy: p.y };
      (ev.target as Element).setPointerCapture?.(ev.pointerId);
      ev.preventDefault();
    };
    renderer.events.onEdgeClick = (sid, ev) => {
      if (!this.weighted) return;
      const [u, v] = sid.slice(1).split('-').map(Number);
      const e = this.g.findEdge(u, v);
      if (!e) return;
      e.w = ev.shiftKey ? (e.w <= 1 ? 20 : e.w - 1) : (e.w >= 20 ? 1 : e.w + 1);
      this.changed();
    };
    renderer.svg.addEventListener('pointermove', (ev) => {
      if (!this.drag) return;
      const p = renderer.toSvgPoint(ev);
      if (!this.drag.moved && Math.hypot(p.x - this.drag.sx, p.y - this.drag.sy) < 4) return;
      this.drag.moved = true;
      const n = this.g.nodes[this.drag.id];
      n.x = Math.max(25, Math.min(775, p.x));
      n.y = Math.max(25, Math.min(455, p.y));
      renderer.moveNode(`n${n.id}`, n.x, n.y);
    });
    const up = () => {
      if (!this.drag) return;
      const { id, moved } = this.drag;
      this.drag = null;
      if (moved) { this.onChange(); return; }
      if (this.selected === null) { this.selected = id; this.redraw(); }
      else if (this.selected === id) { this.selected = null; this.redraw(); }
      else {
        const a = this.g.nodes[this.selected], b = this.g.nodes[id];
        const w = this.weighted ? Math.max(1, Math.min(20, Math.round(Math.hypot(a.x - b.x, a.y - b.y) / 40))) : 1;
        this.g.toggleEdge(this.selected, id, w);
        this.selected = null;
        this.changed();
      }
    };
    renderer.svg.addEventListener('pointerup', up);
    renderer.svg.addEventListener('pointercancel', () => (this.drag = null));
  }

  set(g: GraphModel) {
    this.g = g;
    this.selected = null;
    this.changed();
  }

  private changed() { this.onChange(); }
}

export const EDIT_HINT =
  '<b>Editar:</b> clique no espaço vazio para criar um vértice · clique em dois vértices para criar/remover a aresta · arraste para mover · <kbd>Shift</kbd>+clique apaga o vértice';
