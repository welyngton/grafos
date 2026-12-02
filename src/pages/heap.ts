// Página do heap binário (mínimo): a árvore e o vetor lado a lado.
// Cada elemento tem um id estável, então as trocas aparecem animadas
// tanto na árvore quanto no vetor.

import { heapCode, heapPseudo } from '../code/heap';
import { Scene, SceneEdge, SceneNode } from '../core/scene';
import { button, randomDistinct } from '../core/ui';
import { TFrame, keyControls, mountTreePage } from './treepage';

interface Item { id: number; key: number }
let nextId = 1;
const item = (key: number): Item => ({ id: nextId++, key });

function heapScene(h: Item[], cls: Record<number, string> = {}, extra: Item[] = []): Scene {
  const nodes: SceneNode[] = [];
  const edges: SceneEdge[] = [];
  const n = h.length;
  const L = n ? Math.floor(Math.log2(n)) : 0;
  const W = Math.max(8, 2 ** L) * 52;
  h.forEach((it, i) => {
    const l = Math.floor(Math.log2(i + 1));
    const p = i - (2 ** l - 1);
    nodes.push({ id: `h${it.id}`, x: ((p + 0.5) * W) / 2 ** l, y: l * 76, label: String(it.key), cls: cls[i], sub: `[${i}]` });
    if (i > 0) edges.push({ id: `he${i}`, a: `h${h[(i - 1) >> 1].id}`, b: `h${it.id}` });
  });
  const rowY = (L + 1) * 76 + 30;
  const cw = 46;
  const x0 = W / 2 - (Math.max(n, 1) * cw) / 2 + cw / 2;
  h.forEach((it, i) => nodes.push({ id: `a${it.id}`, x: x0 + i * cw, y: rowY, label: String(it.key), cls: `cell ${cls[i] ?? ''}`, shape: 'rect', sub: String(i) }));
  // Elementos fora do heap (ex.: o mínimo recém-extraído) aparecem à direita.
  extra.forEach((it, j) => nodes.push({ id: `h${it.id}`, x: W + 40, y: 30 + j * 50, label: String(it.key), cls: 'found', sub: 'extraído' }));
  return { nodes, edges };
}

const aux = (h: Item[]) => [
  { label: 'Vetor', values: h.map((x) => x.key), empty: 'vazio' },
  { label: 'Tamanho', values: [h.length] },
];

function frame(h: Item[], pseudo: string, line: number | number[], msg: string, cls: Record<number, string> = {}, extra: Item[] = []): TFrame {
  return { tree: null, scene: heapScene(h.map((x) => ({ ...x })), cls, extra), pseudo, line, msg, aux: aux(h) };
}

/** Desce o elemento da posição i, gerando um passo por comparação/troca. */
function siftDown(h: Item[], i: number, F: TFrame[], pseudo: string, base: number, extra: Item[] = []) {
  for (;;) {
    const l = 2 * i + 1, r = 2 * i + 2;
    let m = i;
    if (l < h.length && h[l].key < h[m].key) m = l;
    if (r < h.length && h[r].key < h[m].key) m = r;
    const cls: Record<number, string> = { [i]: 'current' };
    if (l < h.length) cls[l] = 'path';
    if (r < h.length) cls[r] = 'path';
    if (m === i) {
      F.push(frame(h, pseudo, base, l < h.length ? `${h[i].key} já é menor ou igual aos filhos: para de descer.` : `${h[i].key} é folha: para de descer.`, { [i]: 'done' }, extra));
      return;
    }
    cls[m] = 'found';
    F.push(frame(h, pseudo, base, `O menor entre ${h[i].key} e seus filhos é <b>${h[m].key}</b>.`, cls, extra));
    [h[i], h[m]] = [h[m], h[i]];
    F.push(frame(h, pseudo, base + 1, `Trocamos: ${h[m].key} desce para a posição ${m}.`, { [m]: 'current', [i]: 'new' }, extra));
    i = m;
  }
}

export function insertHeap(h0: Item[], key: number): { F: TFrame[]; h: Item[] } {
  const h = [...h0];
  const F: TFrame[] = [];
  h.push(item(key));
  let i = h.length - 1;
  F.push(frame(h, 'insert', 1, `Colocamos ${key} na primeira posição livre do vetor (índice ${i}), mantendo a árvore <b>completa</b>.`, { [i]: 'new' }));
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (h[p].key <= h[i].key) {
      F.push(frame(h, 'insert', 2, `Pai ${h[p].key} ≤ ${h[i].key}: a propriedade do heap vale. Fim.`, { [i]: 'done', [p]: 'path' }));
      return { F, h };
    }
    F.push(frame(h, 'insert', 2, `Pai ${h[p].key} &gt; ${h[i].key}: precisa subir.`, { [i]: 'current', [p]: 'found' }));
    [h[i], h[p]] = [h[p], h[i]];
    F.push(frame(h, 'insert', [3, 4], `Trocamos com o pai. ${key} agora está no índice ${p}.`, { [p]: 'current' }));
    i = p;
  }
  F.push(frame(h, 'insert', 2, `${key} chegou à raiz: é o novo mínimo.`, { 0: 'done' }));
  return { F, h };
}

export function extractHeap(h0: Item[]): { F: TFrame[]; h: Item[] } {
  const h = [...h0];
  const F: TFrame[] = [];
  if (!h.length) {
    F.push(frame(h, 'extract', 0, 'O heap está vazio.'));
    return { F, h };
  }
  const min = h[0];
  F.push(frame(h, 'extract', 1, `O mínimo está sempre na raiz: <b>${min.key}</b>.`, { 0: 'found' }));
  const last = h.pop()!;
  if (!h.length) {
    F.push(frame(h, 'extract', 4, `Extraímos ${min.key}. O heap ficou vazio.`, {}, [min]));
    return { F, h };
  }
  h[0] = last;
  F.push(frame(h, 'extract', 2, `O último elemento (${last.key}) vai para a raiz, e o tamanho diminui.`, { 0: 'current' }, [min]));
  F.push(frame(h, 'extract', 3, `Agora ${last.key} desce até a posição correta.`, { 0: 'current' }, [min]));
  siftDown(h, 0, F, 'extract', 6, [min]);
  F.push(frame(h, 'extract', 4, `Devolvemos ${min.key}. O novo mínimo é ${h[0].key}.`, { 0: 'done' }, [min]));
  return { F, h };
}

export function buildHeap(keys: number[]): { F: TFrame[]; h: Item[] } {
  const h = keys.map(item);
  const F: TFrame[] = [];
  F.push(frame(h, 'build', 0, `Vetor inicial: ${keys.join(', ')}. Ainda não é um heap.`));
  for (let i = Math.floor(h.length / 2) - 1; i >= 0; i--) {
    F.push(frame(h, 'build', [1, 2], `Desce o elemento do índice ${i} (${h[i].key}). As folhas (índices ≥ ${Math.floor(h.length / 2)}) já são heaps sozinhas.`, { [i]: 'current' }));
    siftDown(h, i, F, 'build', 4);
  }
  F.push(frame(h, 'build', 1, `Heap construído em O(n). O mínimo, ${h[0].key}, está na raiz.`, { 0: 'done' }));
  return { F, h };
}

export function mountHeap(root: HTMLElement) {
  let heap: Item[] = buildHeap([15, 8, 23, 4, 42, 16, 11, 30]).h;
  return mountTreePage(root, {
    title: 'Heap binário',
    intro: `
      <p>Um <b>heap mínimo</b> é uma árvore binária <b>completa</b> (todos os níveis cheios, exceto talvez o último, preenchido da
      esquerda para a direita) em que <b>cada pai é menor ou igual aos filhos</b>. Por isso o menor elemento está sempre na raiz.</p>
      <p>Por ser completa, a árvore cabe num <b>vetor</b> sem ponteiros: os filhos do índice <i>i</i> estão em <i>2i+1</i> e
      <i>2i+2</i>. Abaixo da árvore você vê o mesmo heap guardado como vetor.</p>`,
    legend: [
      ['n-current', 'elemento em movimento'],
      ['n-path', 'comparando'],
      ['n-found', 'menor / mínimo'],
      ['n-new', 'trocado / inserido'],
    ],
    code: heapCode,
    pseudo: heapPseudo,
    pseudoTitles: { insert: 'Pseudocódigo (inserção)', extract: 'Pseudocódigo (extrair mínimo)', build: 'Pseudocódigo (construir heap)' },
    initial: () => null,
    initialMsg: '',
    controls: (api) => {
      const play = (r: { F: TFrame[]; h: Item[] }) => { heap = r.h; api.play(r.F); };
      keyControls(api.toolbar, [{ label: 'Inserir', run: (x) => play(insertHeap(heap, x)), primary: true }]);
      const g = document.createElement('div');
      g.className = 'group';
      button(g, 'Extrair mínimo', () => play(extractHeap(heap)));
      button(g, 'Construir de vetor aleatório', () => play(buildHeap(randomDistinct(10))));
      button(g, 'Limpar', () => { heap = []; api.play([frame(heap, 'insert', 0, 'Heap vazio. Insira valores.')]); });
      api.toolbar.appendChild(g);
      // estado inicial
      queueMicrotask(() => api.play([frame(heap, 'insert', 0, 'Um heap mínimo pronto. Insira um valor ou extraia o mínimo.')]));
    },
    theory: `
      <h2>Para entender</h2>
      <div class="cards">
        <div class="card"><h3>Fila de prioridade</h3><p>O heap é a implementação clássica de fila de prioridade: inserir e extrair o
          mínimo custam <b>O(log n)</b>; consultar o mínimo, <b>O(1)</b>. É o heap usado no algoritmo de <a href="#/agm">Prim</a> e no de Dijkstra.</p></div>
        <div class="card"><h3>Construção em O(n)</h3><p>Descer os elementos do último pai até a raiz custa O(n) no total, mais barato do que
          inserir um a um (O(n log n)).</p></div>
        <div class="card"><h3>Heapsort</h3><p>Construa o heap e extraia o mínimo n vezes: ordenação em <b>O(n log n)</b> sem memória extra.</p></div>
        <div class="card"><h3>Não é uma ABB</h3><p>No heap só vale a relação pai ≤ filho; irmãos não têm ordem entre si. Buscar um valor
          qualquer custa O(n).</p></div>
      </div>`,
  });
}
