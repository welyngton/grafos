// Página de grafos: representações (matriz e lista de adjacência) e
// operações básicas, com as duas estruturas atualizadas lado a lado.

import { GraphOp, graphOpCode, graphOpPseudo } from '../code/graphops';
import { EDIT_HINT, GraphEditor, GraphModel, ekey, exampleGraph, graphScene } from '../core/graph';
import { Frame, Player } from '../core/player';
import { SceneRenderer } from '../core/scene';
import { algoPage, button, codePanel, legend } from '../core/ui';

interface OpFrame extends Frame {
  g: GraphModel;
  op?: GraphOp;
  nodeCls?: Record<number, string>;
  edgeCls?: Record<string, string>;
  /** Classes por célula da matriz, chave "u,v". */
  mat?: Record<string, string>;
  /** Linhas/colunas inteiras destacadas na matriz. */
  matRow?: number;
  matCol?: number;
  /** Classes por item da lista, chave "u,i" (i = posição na lista de u). */
  list?: Record<string, string>;
  listRow?: number;
}

const OPS: { id: GraphOp; label: string; args: 0 | 1 | 2 }[] = [
  { id: 'neighbors', label: 'Vizinhos de u', args: 1 },
  { id: 'degree', label: 'Grau de u', args: 1 },
  { id: 'hasEdge', label: 'Existe aresta u–v?', args: 2 },
  { id: 'addEdge', label: 'Inserir aresta u–v', args: 2 },
  { id: 'removeEdge', label: 'Remover aresta u–v', args: 2 },
  { id: 'addVertex', label: 'Inserir vértice', args: 0 },
  { id: 'removeVertex', label: 'Remover vértice u', args: 1 },
];

const TITLES: Record<GraphOp, string> = {
  neighbors: 'Pseudocódigo (vizinhos)',
  degree: 'Pseudocódigo (grau)',
  hasEdge: 'Pseudocódigo (existe aresta)',
  addEdge: 'Pseudocódigo (inserir aresta)',
  removeEdge: 'Pseudocódigo (remover aresta)',
  addVertex: 'Pseudocódigo (inserir vértice)',
  removeVertex: 'Pseudocódigo (remover vértice)',
};

/** Gera os passos de uma operação. Operações que alteram o grafo trabalham numa cópia. */
export function opFrames(g0: GraphModel, op: GraphOp, u: number, v: number): OpFrame[] {
  let g = g0.clone();
  const F: OpFrame[] = [];
  const push = (f: Omit<OpFrame, 'g' | 'op'> & { g?: GraphModel }) => F.push({ op, ...f, g: f.g ?? g.clone() });
  const n = g.size;

  switch (op) {
    case 'neighbors': {
      const found: number[] = [];
      const mat: Record<string, string> = {};
      for (let x = 0; x < n; x++) {
        const has = !!g.findEdge(u, x);
        mat[`${u},${x}`] = has ? 'hit' : 'scan';
        if (has) found.push(x);
        const nodeCls: Record<number, string> = { [u]: 'current' };
        found.forEach((y) => (nodeCls[y] = 'done'));
        push({
          line: 2, mat: { ...mat, [`${u},${x}`]: has ? 'hit cur' : 'scan cur' }, matRow: u, nodeCls,
          edgeCls: has ? { [ekey(u, x)]: 'active' } : {},
          msg: `Matriz: M[${u}][${x}] = ${has ? 1 : 0}${has ? ` → <b>${x}</b> é vizinho` : ''}. (${x + 1} de ${n} células lidas)`,
        });
      }
      const L = g.neighbors(u);
      const list: Record<string, string> = {};
      L.forEach((x, i) => {
        list[`${u},${i}`] = 'hit';
        const nodeCls: Record<number, string> = { [u]: 'current' };
        L.slice(0, i + 1).forEach((y) => (nodeCls[y] = 'done'));
        push({ line: 4, list: { ...list, [`${u},${i}`]: 'hit cur' }, listRow: u, nodeCls, edgeCls: { [ekey(u, x)]: 'active' }, msg: `Lista: o ${i + 1}º elemento de L[${u}] é <b>${x}</b>.` });
      });
      const nodeCls: Record<number, string> = { [u]: 'current' };
      L.forEach((y) => (nodeCls[y] = 'done'));
      push({
        line: [2, 4], list, listRow: u, mat, matRow: u, nodeCls,
        msg: `Vizinhos de ${u}: <b>${L.length ? L.join(', ') : 'nenhum'}</b>. A matriz leu <b>${n}</b> células; a lista leu só <b>${L.length}</b> elemento(s).`,
      });
      break;
    }
    case 'degree': {
      const d = g.neighbors(u).length;
      const nodeCls: Record<number, string> = { [u]: 'current' };
      g.neighbors(u).forEach((y) => (nodeCls[y] = 'done'));
      const mat: Record<string, string> = {};
      for (let x = 0; x < n; x++) mat[`${u},${x}`] = g.findEdge(u, x) ? 'hit' : 'scan';
      push({ line: 2, mat, matRow: u, nodeCls, msg: `Matriz: somamos a linha ${u} inteira (${n} células): grau = <b>${d}</b>.` });
      push({ line: 4, listRow: u, nodeCls, msg: `Lista: o grau é o tamanho de L[${u}] = <b>${d}</b>. Se o tamanho estiver guardado, a resposta é imediata.` });
      push({ line: [2, 4], nodeCls, mat, matRow: u, listRow: u, msg: `O grau de ${u} é <b>${d}</b>: o número de arestas que tocam ${u}. Num grafo, a soma dos graus é 2 × (número de arestas) = ${2 * g.edges.length}.` });
      break;
    }
    case 'hasEdge': {
      const has = !!g.findEdge(u, v);
      const nodeCls = { [u]: 'current', [v]: 'current' };
      const ec = has ? { [ekey(u, v)]: 'active' } : {};
      push({ line: 2, mat: { [`${u},${v}`]: has ? 'hit cur' : 'scan cur' }, nodeCls, msg: `Matriz: basta olhar M[${u}][${v}] = ${has ? 1 : 0}. Uma única leitura.` });
      const L = g.neighbors(u);
      const list: Record<string, string> = {};
      let found = false;
      for (let i = 0; i < L.length; i++) {
        const hit = L[i] === v;
        list[`${u},${i}`] = hit ? 'hit' : 'scan';
        push({ line: 4, list: { ...list, [`${u},${i}`]: (hit ? 'hit' : 'scan') + ' cur' }, listRow: u, nodeCls, msg: `Lista: L[${u}][${i}] = ${L[i]}${hit ? ` = ${v}, achamos!` : ` ≠ ${v}`}.` });
        if (hit) { found = true; break; }
      }
      if (!found) push({ line: 5, list, listRow: u, nodeCls, msg: `Lista: percorremos L[${u}] inteira sem achar ${v}.` });
      push({ line: has ? [2, 4] : [2, 5], nodeCls, edgeCls: ec, msg: has ? `<b>Sim</b>, existe a aresta ${u}–${v}.` : `<b>Não</b> existe a aresta ${u}–${v}.` });
      break;
    }
    case 'addEdge': {
      if (u === v) { push({ msg: 'Escolha dois vértices diferentes (este aplicativo não usa laços).' }); break; }
      if (g.findEdge(u, v)) { push({ nodeCls: { [u]: 'current', [v]: 'current' }, edgeCls: { [ekey(u, v)]: 'active' }, msg: `A aresta ${u}–${v} já existe.` }); break; }
      push({ line: 0, nodeCls: { [u]: 'current', [v]: 'current' }, msg: `Inserindo a aresta ${u}–${v}.` });
      g.toggleEdge(u, v);
      push({ line: 2, mat: { [`${u},${v}`]: 'new', [`${v},${u}`]: 'new' }, nodeCls: { [u]: 'current', [v]: 'current' }, edgeCls: { [ekey(u, v)]: 'tree' }, msg: `Matriz: M[${u}][${v}] e M[${v}][${u}] passam a 1. A matriz de um grafo não direcionado é <b>simétrica</b>.` });
      const iu = g.neighbors(u).indexOf(v), iv = g.neighbors(v).indexOf(u);
      push({ line: 4, list: { [`${u},${iu}`]: 'new', [`${v},${iv}`]: 'new' }, nodeCls: { [u]: 'current', [v]: 'current' }, edgeCls: { [ekey(u, v)]: 'tree' }, msg: `Lista: ${v} entra em L[${u}] e ${u} entra em L[${v}]. (Aqui as listas são mostradas em ordem crescente.)` });
      push({ edgeCls: { [ekey(u, v)]: 'tree' }, msg: `Aresta ${u}–${v} inserida. O grafo agora tem ${g.edges.length} arestas.` });
      break;
    }
    case 'removeEdge': {
      if (!g.findEdge(u, v)) { push({ nodeCls: { [u]: 'current', [v]: 'current' }, msg: `Não existe aresta ${u}–${v} para remover.` }); break; }
      const iu = g.neighbors(u).indexOf(v), iv = g.neighbors(v).indexOf(u);
      push({ line: 2, mat: { [`${u},${v}`]: 'del', [`${v},${u}`]: 'del' }, nodeCls: { [u]: 'current', [v]: 'current' }, edgeCls: { [ekey(u, v)]: 'removing' }, msg: `Matriz: zeramos M[${u}][${v}] e M[${v}][${u}].` });
      push({ line: 4, list: { [`${u},${iu}`]: 'del', [`${v},${iv}`]: 'del' }, nodeCls: { [u]: 'current', [v]: 'current' }, edgeCls: { [ekey(u, v)]: 'removing' }, msg: `Lista: procuramos e retiramos ${v} de L[${u}] e ${u} de L[${v}].` });
      g.toggleEdge(u, v);
      push({ line: [2, 4], msg: `Aresta ${u}–${v} removida.` });
      break;
    }
    case 'addVertex': {
      if (n >= 26) { push({ msg: 'Limite de 26 vértices nesta demonstração.' }); break; }
      const pos = freeSpot(g);
      const id = g.addNode(pos.x, pos.y);
      push({ line: 2, matRow: id, matCol: id, nodeCls: { [id]: 'new' }, msg: `Matriz: ganha uma nova linha e uma nova coluna (${id}), cheias de zeros. Agora ela é ${id + 1}×${id + 1}.` });
      push({ line: 4, listRow: id, nodeCls: { [id]: 'new' }, msg: `Lista: basta acrescentar uma lista vazia L[${id}].` });
      push({ nodeCls: { [id]: 'new' }, msg: `Vértice ${id} inserido, ainda sem arestas (grau 0). Clique nele e em outro vértice para ligá-los.` });
      break;
    }
    case 'removeVertex': {
      const viz = g.neighbors(u);
      const ec: Record<string, string> = {};
      viz.forEach((x) => (ec[ekey(u, x)] = 'removing'));
      push({ line: 1, nodeCls: { [u]: 'remove' }, edgeCls: ec, matRow: u, matCol: u, listRow: u, msg: `Removendo o vértice ${u}: primeiro saem as ${viz.length} aresta(s) ligadas a ele.` });
      for (const x of viz) g.toggleEdge(u, x);
      push({ line: [2, 3], nodeCls: { [u]: 'remove' }, matRow: u, matCol: u, listRow: u, msg: `Depois a linha e a coluna ${u} da matriz e a lista L[${u}] são apagadas.` });
      g = g.clone();
      g.removeNode(u);
      push({ line: 4, msg: `Vértice removido. Os vértices maiores que ${u} foram <b>renumerados</b> (cada um perdeu 1), para que os índices continuem de 0 a ${g.size - 1}.` });
      break;
    }
  }
  return F;
}

function freeSpot(g: GraphModel) {
  let best = { x: 400, y: 240 }, bestD = -1;
  for (let i = 0; i < 200; i++) {
    const c = { x: 50 + Math.random() * 700, y: 45 + Math.random() * 390 };
    const d = Math.min(...g.nodes.map((nn) => Math.hypot(nn.x - c.x, nn.y - c.y)), 1e9);
    if (d > bestD) { bestD = d; best = c; }
  }
  return { x: Math.round(best.x), y: Math.round(best.y) };
}

/** Desenha a matriz e a lista de adjacência com os destaques do passo. */
function renderRepr(el: HTMLElement, f: OpFrame) {
  const g = f.g;
  const n = g.size;
  let m = '<div class="repr-block"><h4>Matriz de adjacência</h4><div class="matrix-wrap"><table class="matrix"><thead><tr><th></th>';
  for (let j = 0; j < n; j++) m += `<th class="${f.matCol === j ? 'rc' : ''}">${j}</th>`;
  m += '</tr></thead><tbody>';
  for (let i = 0; i < n; i++) {
    m += `<tr><th class="${f.matRow === i ? 'rc' : ''}">${i}</th>`;
    for (let j = 0; j < n; j++) {
      const val = g.findEdge(i, j) ? 1 : 0;
      const shown = f.mat?.[`${i},${j}`]?.includes('del') ? 1 : val;
      const cls = [shown ? 'one' : '', f.mat?.[`${i},${j}`] ?? '', f.matRow === i || f.matCol === j ? 'rc' : ''].join(' ');
      m += `<td class="${cls}">${shown}</td>`;
    }
    m += '</tr>';
  }
  m += '</tbody></table></div></div>';
  let l = '<div class="repr-block"><h4>Lista de adjacência</h4><div class="adjlist">';
  for (let i = 0; i < n; i++) {
    const viz = g.neighbors(i);
    l += `<div class="al-row ${f.listRow === i ? 'rc' : ''}"><span class="al-head">${i}</span><span class="al-arrow">→</span>`;
    // durante a remoção a aresta ainda aparece, marcada
    viz.forEach((x, k) => (l += `<span class="al-item ${f.list?.[`${i},${k}`] ?? ''}">${x}</span>`));
    if (!viz.length) l += '<span class="al-empty">∅</span>';
    l += '</div>';
  }
  l += '</div></div>';
  const mem = `<p class="muted repr-mem">Memória: matriz ${n}×${n} = <b>${n * n}</b> células · lista = ${n} cabeças + <b>${2 * g.edges.length}</b> itens</p>`;
  el.innerHTML = (n ? m + l : '<p class="muted">Grafo vazio.</p>') + mem;
}

export function mountGraphs(root: HTMLElement) {
  const p = algoPage(
    root,
    'Grafos: representação e operações',
    `<p>Um <b>grafo</b> G = (V, E) é um conjunto de <b>vértices</b> ligados por <b>arestas</b>. Antes de rodar qualquer algoritmo,
    é preciso guardá-lo na memória. As duas formas clássicas são a <b>matriz de adjacência</b> (usada no programa Grafo do trabalho
    original: <code>G-&gt;edge[u][v]</code>) e a <b>lista de adjacência</b>.</p>
    <p>Edite o grafo à vontade e veja as duas representações mudarem ao vivo. Depois escolha uma operação para comparar o custo de cada uma.</p>`,
  );
  root.classList.add('page-graphs');
  const renderer = new SceneRenderer(p.stage);
  p.aux.classList.add('repr');

  // Controles de operação
  const og = document.createElement('div');
  og.className = 'group';
  og.innerHTML = `<label class="group-label">Operação: <select class="op"></select></label>
    <label class="group-label lu">u: <select class="u"></select></label>
    <label class="group-label lv">v: <select class="v"></select></label>`;
  const opSel = og.querySelector<HTMLSelectElement>('.op')!;
  const uSel = og.querySelector<HTMLSelectElement>('.u')!;
  const vSel = og.querySelector<HTMLSelectElement>('.v')!;
  OPS.forEach((o) => opSel.add(new Option(o.label, o.id)));
  button(og, '▶ Executar', () => runOp(), 'primary');
  p.toolbar.appendChild(og);

  let frame: OpFrame | null = null;
  const editor = new GraphEditor(exampleGraph(), renderer, p.toolbar, () => draw(false), () => reset(), false);
  p.hint.innerHTML = EDIT_HINT;
  legend(p.legend, [['n-current', 'vértice consultado'], ['n-done', 'vizinho encontrado'], ['n-new', 'novo'], ['n-remove', 'a remover'], ['e-active', 'aresta consultada']]);
  codePanel(p.code, graphOpCode);
  p.theory.innerHTML = `
    <h2>Matriz ou lista?</h2>
    <div class="table-wrap"><table class="cmp">
      <thead><tr><th>Operação</th><th>Matriz de adjacência</th><th>Lista de adjacência</th></tr></thead>
      <tbody>
        <tr><td>Memória</td><td>O(V²)</td><td>O(V + E)</td></tr>
        <tr><td>Existe aresta u–v?</td><td><b>O(1)</b></td><td>O(grau(u))</td></tr>
        <tr><td>Listar vizinhos de u</td><td>O(V)</td><td><b>O(grau(u))</b></td></tr>
        <tr><td>Grau de u</td><td>O(V)</td><td><b>O(1)</b> com tamanho guardado</td></tr>
        <tr><td>Inserir aresta</td><td>O(1)</td><td>O(1)</td></tr>
        <tr><td>Remover aresta</td><td><b>O(1)</b></td><td>O(grau)</td></tr>
        <tr><td>Inserir vértice</td><td>O(V²) se realocar</td><td><b>O(1)</b></td></tr>
        <tr><td>Remover vértice</td><td>O(V²)</td><td>O(V + E)</td></tr>
        <tr><td>BFS / DFS completas</td><td>O(V²)</td><td><b>O(V + E)</b></td></tr>
      </tbody>
    </table></div>
    <div class="cards" style="margin-top:1rem">
      <div class="card"><h3>Vocabulário</h3><p><b>Adjacentes</b>: ligados por aresta. <b>Grau</b>: número de arestas no vértice.
        <b>Caminho</b>: sequência de vértices adjacentes. <b>Ciclo</b>: caminho que volta ao início. <b>Conexo</b>: há caminho entre todo par.</p></div>
      <div class="card"><h3>Grafos e árvores</h3><p>Uma árvore é um grafo conexo e sem ciclos, com exatamente V − 1 arestas. Busca em largura,
        busca em profundidade, Prim e Kruskal extraem árvores de grafos. Veja as próximas páginas.</p></div>
      <div class="card"><h3>Direcionados e com peso</h3><p>Num <b>digrafo</b> a matriz deixa de ser simétrica e cada arco entra em uma só lista.
        Com <b>pesos</b>, guarda-se o peso no lugar do 1 (matriz) ou junto do vizinho (lista).</p></div>
      <div class="card"><h3>Qual escolher?</h3><p>Grafos <b>densos</b> (E ≈ V²) ou consultas "existe aresta?" frequentes: matriz.
        Grafos <b>esparsos</b> (redes sociais, mapas, a maioria dos casos reais): lista.</p></div>
    </div>`;

  const player = new Player<OpFrame>(p.player, (f, _i, animate) => {
    frame = f;
    if (f.op && graphOpPseudo[f.op]) {
      p.pseudo.set(graphOpPseudo[f.op]);
      p.pseudoTitle.textContent = TITLES[f.op];
    }
    draw(animate);
    p.msg.innerHTML = f.msg;
    p.pseudo.highlight(f.line);
    renderRepr(p.aux, f);
  });

  function draw(animate: boolean) {
    const f = frame;
    const g = f?.g ?? editor.g;
    renderer.render(graphScene(g, { nodeCls: f?.nodeCls, edgeCls: f?.edgeCls, selected: editor.selected }), animate);
    if (f && !f.op) renderRepr(p.aux, { ...f, g: editor.g });
  }

  function refreshSelects() {
    for (const sel of [uSel, vSel]) {
      const prev = Number(sel.value) || 0;
      sel.innerHTML = '';
      for (let i = 0; i < editor.g.size; i++) sel.add(new Option(String(i), String(i)));
      sel.value = String(Math.min(prev, Math.max(0, editor.g.size - 1)));
    }
    if (vSel.value === uSel.value && editor.g.size > 1 && !frame?.op) vSel.value = String((Number(uSel.value) + 1) % editor.g.size);
  }

  function refreshArgs() {
    const o = OPS.find((x) => x.id === opSel.value)!;
    og.querySelector<HTMLElement>('.lu')!.style.display = o.args >= 1 ? '' : 'none';
    og.querySelector<HTMLElement>('.lv')!.style.display = o.args >= 2 ? '' : 'none';
    p.pseudo.set(graphOpPseudo[o.id]);
    p.pseudoTitle.textContent = TITLES[o.id];
  }

  function reset() {
    refreshSelects();
    const idle: OpFrame = {
      g: editor.g,
      msg: 'Edite o grafo e veja a matriz e a lista mudarem. Escolha uma operação e clique em <b>▶ Executar</b>.',
    };
    player.load([idle], false);
  }

  function runOp() {
    const op = opSel.value as GraphOp;
    const o = OPS.find((x) => x.id === op)!;
    if (o.args > 0 && !editor.g.size) {
      p.msg.innerHTML = '<b>O grafo está vazio!</b> Crie alguns vértices primeiro.';
      return;
    }
    editor.selected = null;
    const frames = opFrames(editor.g, op, Number(uSel.value), Number(vSel.value));
    // Operações que alteram o grafo: o resultado final passa a ser o grafo do editor.
    editor.g = frames[frames.length - 1].g.clone();
    frames[frames.length - 1].g = editor.g;
    refreshSelects();
    player.load(frames, true);
  }

  opSel.addEventListener('change', refreshArgs);
  refreshArgs();
  reset();
  return () => player.destroy();
}
