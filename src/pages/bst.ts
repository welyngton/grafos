// Página da árvore binária de busca: busca, inserção e remoção animadas.

import { bstCode, bstPseudo } from '../code/bst';
import { BNode, clone, count, fromKeys, newNode, realHeight } from '../core/bintree';
import { button, parseInts, randomDistinct } from '../core/ui';
import { TFrame, keyControls, mountTreePage } from './treepage';

const info = (r: BNode | null) => [
  { label: 'Nós', values: [count(r)] },
  { label: 'Altura', values: [realHeight(r)] },
];

/** Busca x, gerando um passo por comparação. */
export function searchFrames(root0: BNode | null, x: number): TFrame[] {
  const root = clone(root0);
  const F: TFrame[] = [];
  const path: number[] = [];
  const cls = (cur?: number, last = 'current') => {
    const c: Record<number, string> = {};
    path.forEach((id) => (c[id] = 'path'));
    if (cur !== undefined) c[cur] = last;
    return c;
  };
  F.push({ tree: clone(root), pseudo: 'search', line: [0, 1], msg: `Procurando <b>${x}</b> a partir da raiz.`, opts: { ghost: { key: x, at: root?.id } }, aux: info(root) });
  let n = root;
  while (n) {
    if (x === n.key) {
      F.push({ tree: clone(root), pseudo: 'search', line: [2, 3], msg: `${x} = ${n.key}: <b>encontrado</b> após ${path.length + 1} comparação(ões).`, opts: { cls: cls(n.id, 'found') }, aux: info(root) });
      return F;
    }
    const goLeft = x < n.key;
    F.push({
      tree: clone(root), pseudo: 'search', line: goLeft ? [2, 4] : [2, 5],
      msg: `${x} ${goLeft ? '&lt;' : '&gt;'} ${n.key}: seguimos para a <b>${goLeft ? 'esquerda' : 'direita'}</b>.`,
      opts: { cls: cls(n.id), ghost: { key: x, at: n.id, side: goLeft ? 'left' : 'right' } }, aux: info(root),
    });
    path.push(n.id);
    n = goLeft ? n.left : n.right;
  }
  F.push({ tree: clone(root), pseudo: 'search', line: 6, msg: `Chegamos a um ponteiro nulo: <b>${x} não está na árvore</b>.`, opts: { cls: cls(), ghost: { key: x, cls: 'miss' } }, aux: info(root) });
  return F;
}

export function insertFrames(root0: BNode | null, x: number): TFrame[] {
  let root = clone(root0);
  const F: TFrame[] = [];
  const path: number[] = [];
  const cls = (cur?: number, k = 'current') => {
    const c: Record<number, string> = {};
    path.forEach((id) => (c[id] = 'path'));
    if (cur !== undefined) c[cur] = k;
    return c;
  };
  if (!root) {
    root = newNode(x);
    F.push({ tree: null, pseudo: 'insert', line: [0, 1], msg: `A árvore está vazia.`, opts: { ghost: { key: x } } });
    F.push({ tree: clone(root), pseudo: 'insert', line: 1, msg: `${x} vira a <b>raiz</b>.`, opts: { cls: { [root.id]: 'new' } }, aux: info(root) });
    return F;
  }
  F.push({ tree: clone(root), pseudo: 'insert', line: [0, 2], msg: `Inserindo <b>${x}</b>: começamos pela raiz.`, opts: { ghost: { key: x, at: root.id } }, aux: info(root) });
  let n = root;
  for (;;) {
    if (x === n.key) {
      F.push({ tree: clone(root), pseudo: 'insert', line: 4, msg: `${x} já existe na árvore. Uma ABB não guarda chaves repetidas.`, opts: { cls: cls(n.id, 'found') }, aux: info(root) });
      return F;
    }
    const goLeft = x < n.key;
    const child = goLeft ? n.left : n.right;
    F.push({
      tree: clone(root), pseudo: 'insert', line: goLeft ? 5 : 8,
      msg: `${x} ${goLeft ? '&lt;' : '&gt;'} ${n.key}: vamos para a <b>${goLeft ? 'esquerda' : 'direita'}</b>.`,
      opts: { cls: cls(n.id), ghost: { key: x, at: n.id, side: goLeft ? 'left' : 'right' } }, aux: info(root),
    });
    if (!child) {
      const nn = newNode(x);
      if (goLeft) n.left = nn; else n.right = nn;
      path.push(n.id);
      F.push({
        tree: clone(root), pseudo: 'insert', line: goLeft ? 6 : 9,
        msg: `O filho ${goLeft ? 'esquerdo' : 'direito'} de ${n.key} está vazio: <b>${x}</b> é inserido ali, como uma nova folha.`,
        opts: { cls: { ...cls(), [nn.id]: 'new' } }, aux: info(root),
      });
      return F;
    }
    path.push(n.id);
    n = child;
  }
}

export function removeFrames(root0: BNode | null, x: number): TFrame[] {
  const holder: { root: BNode | null } = { root: clone(root0) };
  const F: TFrame[] = [];
  const snap = (line: number | number[], msg: string, cls: Record<number, string> = {}) =>
    F.push({ tree: clone(holder.root), pseudo: 'remove', line, msg, opts: { cls }, aux: info(holder.root) });

  // 1) busca, guardando o pai
  let parent: BNode | null = null;
  let n = holder.root;
  const path: Record<number, string> = {};
  snap([0, 1], `Removendo <b>${x}</b>: primeiro precisamos encontrá-lo.`);
  while (n && n.key !== x) {
    snap(1, `${x} ${x < n.key ? '&lt;' : '&gt;'} ${n.key}: seguimos para a ${x < n.key ? 'esquerda' : 'direita'}.`, { ...path, [n.id]: 'current' });
    path[n.id] = 'path';
    parent = n;
    n = x < n.key ? n.left : n.right;
  }
  if (!n) {
    snap(1, `${x} não está na árvore. Nada a remover.`, path);
    return F;
  }
  const target = n;
  // troca o filho `old` de `par` (ou a raiz) por `neu`
  const replace = (par: BNode | null, old: BNode, neu: BNode | null) => {
    if (!par) holder.root = neu;
    else if (par.left === old) par.left = neu;
    else par.right = neu;
  };

  if (!target.left && !target.right) {
    snap(2, `Encontramos ${x}. Ele é uma <b>folha</b> (não tem filhos): basta retirá-lo.`, { [target.id]: 'remove' });
    replace(parent, target, null);
    snap(2, `${x} removido.`);
  } else if (!target.left || !target.right) {
    const child = (target.left ?? target.right)!;
    snap(3, `Encontramos ${x}. Ele tem <b>um filho</b> (${child.key}): o filho sobe para o lugar dele.`, { [target.id]: 'remove', [child.id]: 'new' });
    replace(parent, target, child);
    snap(3, `${x} removido; a subárvore de ${child.key} subiu um nível.`, { [child.id]: 'new' });
  } else {
    snap(4, `Encontramos ${x}. Ele tem <b>dois filhos</b>: vamos substituí-lo pelo seu <b>sucessor</b>, o menor valor da subárvore direita.`, { [target.id]: 'remove' });
    let sp = target;
    let s = target.right;
    const sc: Record<number, string> = { [target.id]: 'remove' };
    snap(5, `Entramos na subárvore direita (${s.key}) e descemos sempre à esquerda.`, { ...sc, [s.id]: 'current' });
    while (s.left) {
      sc[s.id] = 'path';
      sp = s;
      s = s.left;
      snap(5, `Mais à esquerda: ${s.key}.`, { ...sc, [s.id]: 'current' });
    }
    snap(5, `O sucessor é <b>${s.key}</b>: o menor valor maior que ${x}.`, { [target.id]: 'remove', [s.id]: 'found' });
    // retira s do lugar dele (s não tem filho esquerdo)
    if (sp === target) target.right = s.right;
    else sp.left = s.right;
    snap(6, `Retiramos ${s.key} da posição original${s.right ? ` (o filho direito ${s.right.key} sobe no lugar dele)` : ''}.`, { [target.id]: 'remove' });
    // s ocupa o lugar do alvo
    s.left = target.left;
    s.right = target.right;
    replace(parent, target, s);
    snap(7, `${s.key} ocupa o lugar de ${x}. A propriedade da ABB continua valendo: tudo à esquerda é menor e tudo à direita é maior.`, { [s.id]: 'new' });
  }
  return F;
}

export function mountBst(root: HTMLElement) {
  return mountTreePage(root, {
    title: 'Árvore Binária de Busca',
    intro: `
      <p>Numa <b>árvore binária de busca</b> (ABB) cada nó tem até dois filhos e vale a regra: <b>tudo na subárvore esquerda é menor</b>
      que o nó e <b>tudo na subárvore direita é maior</b>. Assim, para achar um valor basta descer comparando, como numa busca binária.</p>`,
    legend: [
      ['n-current', 'comparando'],
      ['n-path', 'caminho percorrido'],
      ['n-found', 'encontrado / sucessor'],
      ['n-new', 'inserido / movido'],
      ['n-remove', 'a remover'],
    ],
    code: bstCode,
    pseudo: bstPseudo,
    pseudoTitles: { search: 'Pseudocódigo (busca)', insert: 'Pseudocódigo (inserção)', remove: 'Pseudocódigo (remoção)' },
    initial: () => fromKeys([50, 30, 70, 20, 40, 60, 80, 35, 45, 65]),
    initialMsg: 'Digite um valor e escolha uma operação. O valor “fantasma” tracejado mostra a comparação em cada nó.',
    hint: 'Dica: insira uma sequência crescente (ex.: 10 20 30 40 50) e veja a árvore degenerar em uma lista. A AVL resolve isso.',
    controls: (api) => {
      keyControls(api.toolbar, [
        { label: 'Inserir', run: (x) => api.play(insertFrames(api.tree(), x)), primary: true },
        { label: 'Buscar', run: (x) => api.play(searchFrames(api.tree(), x)) },
        { label: 'Remover', run: (x) => api.play(removeFrames(api.tree(), x)) },
      ]);
      const g = document.createElement('div');
      g.className = 'group';
      const seq = document.createElement('input');
      seq.placeholder = 'sequência: 50 30 70';
      seq.className = 'seq';
      seq.setAttribute('aria-label', 'Sequência de valores');
      g.appendChild(seq);
      button(g, 'Montar', () => {
        const ks = parseInts(seq.value);
        if (ks.length) api.set(fromKeys(ks), `Árvore montada inserindo ${ks.join(', ')} nesta ordem.`);
      });
      button(g, 'Aleatória', () => {
        const ks = randomDistinct(9 + Math.floor(Math.random() * 4));
        api.set(fromKeys(ks), `Árvore aleatória: inserimos ${ks.join(', ')}.`);
      });
      button(g, 'Limpar', () => api.set(null, 'Árvore vazia. Insira um valor para criar a raiz.'));
      api.toolbar.appendChild(g);
    },
    theory: `
      <h2>Para entender</h2>
      <div class="cards">
        <div class="card"><h3>Custo depende da altura</h3><p>Busca, inserção e remoção custam <b>O(h)</b>, onde <i>h</i> é a altura.
          Numa árvore equilibrada, h ≈ log₂ n; no pior caso (inserções em ordem) h = n.</p></div>
        <div class="card"><h3>Em-ordem = ordenado</h3><p>Percorrer uma ABB em-ordem (esquerda, raiz, direita) devolve as chaves em
          ordem crescente. Veja na página <a href="#/percursos">Percursos</a>.</p></div>
        <div class="card"><h3>Remoção com dois filhos</h3><p>O sucessor (mínimo da direita) não tem filho esquerdo, então é fácil retirá-lo.
          Usar o predecessor (máximo da esquerda) também funciona.</p></div>
        <div class="card"><h3>Mínimo e máximo</h3><p>O mínimo é o nó mais à esquerda; o máximo, o mais à direita. Ambos em O(h).</p></div>
      </div>`,
  });
}
