// Estrutura comum das páginas de árvores binárias (ABB, percursos, AVL).

import { BNode, TreeSceneOpts, treeScene } from '../core/bintree';
import { Frame, Player } from '../core/player';
import { Scene, SceneRenderer } from '../core/scene';
import { AuxItem, CodeSet, algoPage, codePanel, legend, renderAux } from '../core/ui';

export interface TFrame extends Frame {
  tree: BNode | null;
  opts?: TreeSceneOpts;
  aux?: AuxItem[];
  /** Qual pseudocódigo exibir (quando a página tem várias operações). */
  pseudo?: string;
  /** Cena pronta (usada pela página de heap, que não é uma ABB). */
  scene?: Scene;
}

export interface TreeApi {
  tree: () => BNode | null;
  /** Mostra um conjunto de passos; ao final a árvore passa a ser a do último passo. */
  play: (frames: TFrame[]) => void;
  /** Troca a árvore sem animação de passos. */
  set: (t: BNode | null, msg: string) => void;
  toolbar: HTMLElement;
}

export interface TreePageOpts {
  title: string;
  intro: string;
  legend: [string, string][];
  theory: string;
  code: CodeSet;
  pseudo: Record<string, string[]>;
  pseudoTitles: Record<string, string>;
  initial: () => BNode | null;
  initialMsg: string;
  controls: (api: TreeApi) => void;
  hint?: string;
  /** Decoração padrão da árvore fora das animações (ex.: fatores da AVL). */
  decorate?: (t: BNode | null) => TreeSceneOpts;
}

export function mountTreePage(root: HTMLElement, o: TreePageOpts): () => void {
  const p = algoPage(root, o.title, o.intro);
  const renderer = new SceneRenderer(p.stage);
  renderer.minView = [480, 300];
  legend(p.legend, o.legend);
  p.theory.innerHTML = o.theory;
  p.hint.innerHTML = o.hint ?? '';
  codePanel(p.code, o.code);

  let current: BNode | null = o.initial();
  let pseudoKey = '';

  const setPseudo = (k: string | undefined) => {
    if (!k || k === pseudoKey || !o.pseudo[k]) return;
    pseudoKey = k;
    p.pseudo.set(o.pseudo[k]);
    p.pseudoTitle.textContent = o.pseudoTitles[k] ?? 'Pseudocódigo';
  };
  setPseudo(Object.keys(o.pseudo)[0]);

  const player = new Player<TFrame>(p.player, (f, _i, animate) => {
    setPseudo(f.pseudo);
    renderer.render(f.scene ?? treeScene(f.tree, f.opts), animate);
    p.msg.innerHTML = f.msg;
    p.pseudo.highlight(f.line);
    renderAux(p.aux, f.aux ?? []);
  });

  const api: TreeApi = {
    tree: () => current,
    play: (frames) => {
      if (!frames.length) return;
      current = frames[frames.length - 1].tree;
      player.load(frames, true);
    },
    set: (t, msg) => {
      current = t;
      player.load([{ tree: t, msg, opts: o.decorate?.(t) }], false);
    },
    toolbar: p.toolbar,
  };
  o.controls(api);
  api.set(current, o.initialMsg);

  return () => player.destroy();
}

/** Grupo "valor + botões" para operações com uma chave. */
export function keyControls(
  toolbar: HTMLElement,
  ops: { label: string; run: (x: number) => void; primary?: boolean }[],
  placeholder = 'valor',
): HTMLInputElement {
  const g = document.createElement('div');
  g.className = 'group';
  const input = document.createElement('input');
  input.type = 'number';
  input.min = '-999';
  input.max = '999';
  input.placeholder = placeholder;
  input.className = 'num';
  input.setAttribute('aria-label', 'Valor');
  g.appendChild(input);
  const read = () => {
    const v = Number(input.value);
    if (input.value === '' || !Number.isInteger(v) || Math.abs(v) > 999) {
      input.focus();
      input.classList.add('invalid');
      setTimeout(() => input.classList.remove('invalid'), 600);
      return null;
    }
    return v;
  };
  ops.forEach((op, i) => {
    const b = document.createElement('button');
    b.textContent = op.label;
    if (op.primary) b.className = 'primary';
    b.addEventListener('click', () => {
      const v = read();
      if (v !== null) { op.run(v); input.select(); }
    });
    g.appendChild(b);
    if (i === 0) input.addEventListener('keydown', (e) => { if (e.key === 'Enter') b.click(); });
  });
  toolbar.appendChild(g);
  return input;
}
