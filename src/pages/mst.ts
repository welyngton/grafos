// Página da árvore geradora mínima: Prim e Kruskal.

import { kruskalCode, kruskalPseudo, primCode, primPseudo } from '../code/mst';
import { GraphModel, ekey } from '../core/graph';
import { GFrame, mountGraphPage } from './graphpage';

type Cand = { u: number; v: number; w: number };
const fmt = (e: Cand) => `${e.u}–${e.v} (${e.w})`;

/** Raízes e pais de uma floresta a partir de arestas escolhidas (para desenhar como árvore). */
function forest(n: number, chosen: Cand[]) {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const e of chosen) { adj[e.u].push(e.v); adj[e.v].push(e.u); }
  const parent: (number | null)[] = Array(n).fill(null);
  const seen = Array(n).fill(false);
  const roots: number[] = [];
  for (let r = 0; r < n; r++) {
    if (seen[r]) continue;
    roots.push(r);
    seen[r] = true;
    const q = [r];
    while (q.length) {
      const u = q.shift()!;
      for (const v of adj[u]) if (!seen[v]) { seen[v] = true; parent[v] = u; q.push(v); }
    }
  }
  return { parent, roots };
}

export function primFrames(g: GraphModel, s: number): GFrame[] {
  const n = g.size;
  const frames: GFrame[] = [];
  const inTree = Array(n).fill(false);
  const chosen: Cand[] = [];
  const rejected = new Set<string>();
  let heap: Cand[] = [];
  let active: string | null = null;
  let cur: number | null = null;
  let total = 0;

  const snap = (line: number | number[], msg: string, hiFirst = false) => {
    const nodeCls: Record<number, string> = {};
    for (let v = 0; v < n; v++) nodeCls[v] = v === cur ? 'current' : inTree[v] ? 'done' : '';
    const edgeCls: Record<string, string> = {};
    for (const e of heap) edgeCls[ekey(e.u, e.v)] = 'candidate';
    for (const k of rejected) edgeCls[k] = 'seen';
    for (const e of chosen) edgeCls[ekey(e.u, e.v)] = 'tree';
    if (active) edgeCls[active] = (edgeCls[active] ?? '') + ' active';
    const sorted = [...heap].sort((a, b) => a.w - b.w);
    frames.push({
      line, msg, nodeCls, edgeCls,
      aux: [
        { label: 'Heap de arestas candidatas (menor peso primeiro)', values: sorted.map(fmt), kind: 'list', empty: 'vazio', hi: hiFirst && sorted.length ? [0] : [] },
        { label: 'Árvore T', values: chosen.map(fmt), empty: '∅' },
        { label: 'Custo total', values: [total] },
      ],
    });
  };

  inTree[s] = true;
  cur = s;
  snap(1, `Começamos a árvore pelo vértice <b>${s}</b>.`);
  for (const v of g.neighbors(s)) heap.push({ u: s, v, w: g.weight(s, v) });
  snap(2, `Todas as arestas que saem de ${s} viram candidatas (amarelo tracejado).`, true);
  cur = null;
  while (heap.length) {
    snap(3, 'Ainda há candidatas no heap.', true);
    heap.sort((a, b) => a.w - b.w);
    const e = heap.shift()!;
    active = ekey(e.u, e.v);
    snap(4, `Extraímos a candidata mais leve: <b>${fmt(e)}</b>.`);
    if (inTree[e.v]) {
      rejected.add(active);
      snap(5, `${e.v} já está na árvore: usar ${e.u}–${e.v} formaria um <b>ciclo</b>. Descartamos.`);
      active = null;
      continue;
    }
    inTree[e.v] = true;
    chosen.push(e);
    total += e.w;
    cur = e.v;
    active = null;
    snap(6, `A aresta ${fmt(e)} entra na árvore e o vértice <b>${e.v}</b> passa a fazer parte dela. Custo: ${total}.`);
    let added = 0;
    for (const x of g.neighbors(e.v)) if (!inTree[x]) { heap.push({ u: e.v, v: x, w: g.weight(e.v, x) }); added++; }
    snap([7, 8], added ? `As arestas de ${e.v} para vértices fora da árvore viram candidatas.` : `${e.v} não tem arestas novas para fora da árvore.`, true);
    cur = null;
  }
  heap = [];
  const left = inTree.filter((x) => !x).length;
  snap(9, `Fim! A árvore geradora mínima tem <b>${chosen.length}</b> arestas e custo total <b>${total}</b>.` + (left ? ` (${left} vértice(s) não alcançáveis a partir de ${s}.)` : ''));
  const last = frames[frames.length - 1];
  const parent: (number | null)[] = Array(n).fill(null);
  for (const e of chosen) parent[e.v] = e.u;
  frames.push({ ...last, msg: `A árvore geradora mínima desenhada com raiz em ${s}.`, treeView: { parent, roots: [s] } });
  return frames;
}

export function kruskalFrames(g: GraphModel): GFrame[] {
  const n = g.size;
  const frames: GFrame[] = [];
  const edges: Cand[] = g.edges.map((e) => ({ u: e.u, v: e.v, w: e.w })).sort((a, b) => a.w - b.w || a.u - b.u || a.v - b.v);
  const pai = [...Array(n).keys()];
  const acha = (x: number): number => (pai[x] === x ? x : (pai[x] = acha(pai[x])));
  const chosen: Cand[] = [];
  const rejected = new Set<string>();
  let idx = -1;
  let sorted = false;
  let total = 0;

  const comps = () => {
    const m = new Map<number, number[]>();
    for (let v = 0; v < n; v++) { const r = acha(v); if (!m.has(r)) m.set(r, []); m.get(r)!.push(v); }
    return [...m.values()];
  };

  const snap = (line: number | number[], msg: string, hi: number[] = []) => {
    const cs = comps();
    const compOf: number[] = [];
    cs.forEach((c, i) => c.forEach((v) => (compOf[v] = i)));
    const nodeCls: Record<number, string> = {};
    for (let v = 0; v < n; v++) {
      const c = cs[compOf[v]];
      nodeCls[v] = c.length > 1 ? `comp comp${compOf[v] % 6}` : '';
      if (hi.includes(v)) nodeCls[v] += ' current';
    }
    const edgeCls: Record<string, string> = {};
    for (const k of rejected) edgeCls[k] = 'seen';
    for (const e of chosen) edgeCls[ekey(e.u, e.v)] = 'tree';
    if (idx >= 0 && idx < edges.length) {
      const k = ekey(edges[idx].u, edges[idx].v);
      edgeCls[k] = (edgeCls[k] ?? '') + ' active';
    }
    frames.push({
      line, msg, nodeCls, edgeCls,
      aux: [
        {
          label: sorted ? 'Arestas em ordem de peso' : 'Arestas',
          values: edges.map(fmt),
          hi: idx >= 0 ? [idx] : [],
          dim: edges.map((e, i) => (i < idx && !chosen.includes(e) ? i : -1)).filter((i) => i >= 0),
        },
        { label: 'Conjuntos (componentes)', values: cs.map((c) => `{${c.join(',')}}`) },
        { label: 'Custo total', values: [total] },
      ],
    });
  };

  snap(1, 'Começamos com T vazio: cada vértice é uma "árvore" isolada.');
  sorted = true;
  snap(2, 'Ordenamos todas as arestas pelo peso, da mais leve para a mais pesada.');
  snap(3, 'Cada vértice forma seu próprio conjunto (união-busca).');
  for (idx = 0; idx < edges.length; idx++) {
    const e = edges[idx];
    snap(4, `Próxima aresta da lista: <b>${fmt(e)}</b>.`, [e.u, e.v]);
    if (acha(e.u) !== acha(e.v)) {
      chosen.push(e);
      total += e.w;
      snap([5, 6], `${e.u} e ${e.v} estão em componentes diferentes: a aresta entra em T. Custo: ${total}.`, [e.u, e.v]);
      pai[acha(e.v)] = acha(e.u);
      snap(7, `UNE: os dois componentes viram um só (mesma cor).`, [e.u, e.v]);
      if (chosen.length === n - 1) { idx++; break; }
    } else {
      rejected.add(ekey(e.u, e.v));
      snap([5, 8], `${e.u} e ${e.v} já estão no mesmo componente: a aresta formaria um <b>ciclo</b>. Descartada.`, [e.u, e.v]);
    }
  }
  idx = -1;
  const full = chosen.length === n - 1;
  snap(9, (full ? 'Já temos n−1 arestas: a árvore está completa. ' : '') + `Árvore geradora mínima com <b>${chosen.length}</b> arestas e custo <b>${total}</b>.` + (full ? '' : ' (O grafo é desconexo: o resultado é uma floresta.)'));
  const last = frames[frames.length - 1];
  frames.push({ ...last, msg: 'A árvore (ou floresta) geradora mínima desenhada como árvore enraizada.', treeView: forest(n, chosen) });
  return frames;
}

export function mountMst(root: HTMLElement) {
  return mountGraphPage(root, {
    title: 'Árvore Geradora Mínima',
    intro: `
      <p>Uma <b>árvore geradora</b> de um grafo conexo é uma árvore que usa <i>todos</i> os vértices e parte das arestas.
      Quando as arestas têm peso, a <b>árvore geradora mínima</b> (AGM) é a de menor soma de pesos. Pense em ligar cidades com
      a menor quantidade de cabo possível.</p>
      <p>Dois algoritmos gulosos clássicos: <b>Prim</b> cresce uma única árvore a partir de um vértice; <b>Kruskal</b> junta
      florestas escolhendo sempre a aresta mais leve que não forma ciclo.</p>`,
    weighted: true,
    legend: [
      ['n-done', 'na árvore'],
      ['n-current', 'vértice em foco'],
      ['e-candidate', 'candidata'],
      ['e-tree', 'aresta escolhida'],
      ['e-seen', 'descartada (ciclo)'],
    ],
    variants: [
      { id: 'prim', label: 'Prim', pseudo: primPseudo, pseudoTitle: 'Pseudocódigo (Prim)', code: primCode, needsStart: true, run: primFrames },
      { id: 'kruskal', label: 'Kruskal', pseudo: kruskalPseudo, pseudoTitle: 'Pseudocódigo (Kruskal)', code: kruskalCode, needsStart: false, run: (g) => kruskalFrames(g) },
    ],
    theory: `
      <h2>Para entender</h2>
      <div class="cards">
        <div class="card"><h3>Propriedade do corte</h3><p>Divida os vértices em dois grupos. A aresta mais leve que cruza entre os grupos
          pertence a alguma AGM. Prim e Kruskal são duas formas de aplicar essa regra repetidamente.</p></div>
        <div class="card"><h3>União-busca</h3><p>Kruskal precisa saber rapidamente se dois vértices já estão ligados. A estrutura
          <i>union-find</i> responde isso em tempo quase constante.</p></div>
        <div class="card"><h3>Complexidade</h3><p>Prim com heap: <b>O(E log V)</b>. Kruskal: <b>O(E log E)</b> (dominado pela ordenação).
          Prim com matriz (versão em C): <b>O(V²)</b>, ótimo para grafos densos.</p></div>
        <div class="card"><h3>Mesmo custo</h3><p>Se houver pesos repetidos, Prim e Kruskal podem escolher árvores diferentes,
          mas o <b>custo total é sempre o mesmo</b>. Experimente!</p></div>
      </div>`,
  });
}
