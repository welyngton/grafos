// Árvore binária usada pelas páginas de ABB, percursos e AVL.
// Cada nó tem um id estável para que o desenho anime os movimentos
// (inclusive as rotações da AVL) entre um passo e outro.

import { Scene, SceneEdge, SceneNode } from './scene';

export interface BNode {
  id: number;
  key: number;
  left: BNode | null;
  right: BNode | null;
  /** Altura (usada pela AVL). Folha = 1. */
  h: number;
}

let nextId = 1;
export const newNode = (key: number): BNode => ({ id: nextId++, key, left: null, right: null, h: 1 });

/** Cópia profunda (cada passo da animação guarda o estado da árvore). */
export function clone(n: BNode | null): BNode | null {
  return n ? { ...n, left: clone(n.left), right: clone(n.right) } : null;
}

export const height = (n: BNode | null): number => (n ? n.h : 0);
export const fixHeight = (n: BNode) => { n.h = 1 + Math.max(height(n.left), height(n.right)); };
export const balance = (n: BNode | null): number => (n ? height(n.left) - height(n.right) : 0);

export function realHeight(n: BNode | null): number {
  return n ? 1 + Math.max(realHeight(n.left), realHeight(n.right)) : 0;
}
export function count(n: BNode | null): number {
  return n ? 1 + count(n.left) + count(n.right) : 0;
}

/** Inserção simples em ABB (sem animação), usada para montar exemplos. */
export function bstInsertPlain(root: BNode | null, key: number): BNode {
  if (!root) return newNode(key);
  let cur = root;
  for (;;) {
    if (key === cur.key) return root;
    if (key < cur.key) { if (!cur.left) { cur.left = newNode(key); return root; } cur = cur.left; }
    else { if (!cur.right) { cur.right = newNode(key); return root; } cur = cur.right; }
  }
}

export function fromKeys(keys: number[]): BNode | null {
  let r: BNode | null = null;
  for (const k of keys) r = bstInsertPlain(r, k);
  return r;
}

export interface TreeSceneOpts {
  cls?: Record<number, string>;
  badge?: Record<number, string>;
  sub?: Record<number, string>;
  edgeCls?: Record<number, string>; // por id do filho
  /** Nó "fantasma" (ex.: chave sendo inserida) posicionado junto a outro nó. */
  ghost?: { key: number | string; at?: number; side?: 'left' | 'right'; cls?: string };
}

export const DX = 54;
export const DY = 72;

/** Posições: x pela ordem simétrica (em-ordem), y pela profundidade. */
export function layout(root: BNode | null): Map<number, { x: number; y: number; node: BNode }> {
  const pos = new Map<number, { x: number; y: number; node: BNode }>();
  let i = 0;
  const walk = (n: BNode | null, d: number) => {
    if (!n) return;
    walk(n.left, d + 1);
    pos.set(n.id, { x: i++ * DX, y: d * DY, node: n });
    walk(n.right, d + 1);
  };
  walk(root, 0);
  return pos;
}

export function treeScene(root: BNode | null, o: TreeSceneOpts = {}): Scene {
  const pos = layout(root);
  const nodes: SceneNode[] = [];
  const edges: SceneEdge[] = [];
  for (const { x, y, node } of pos.values()) {
    nodes.push({ id: `t${node.id}`, x, y, label: String(node.key), cls: o.cls?.[node.id], badge: o.badge?.[node.id], sub: o.sub?.[node.id] });
    for (const c of [node.left, node.right]) {
      if (c) edges.push({ id: `te${c.id}`, a: `t${node.id}`, b: `t${c.id}`, cls: o.edgeCls?.[c.id] });
    }
  }
  if (o.ghost) {
    let gx = 0, gy = -DY;
    if (o.ghost.at !== undefined && pos.has(o.ghost.at)) {
      const p = pos.get(o.ghost.at)!;
      gx = p.x + (o.ghost.side === 'left' ? -DX * 0.75 : DX * 0.75);
      gy = p.y - DY * 0.55;
    } else if (pos.size) {
      const xs = [...pos.values()].map((p) => p.x);
      gx = (Math.min(...xs) + Math.max(...xs)) / 2;
    }
    nodes.push({ id: 'ghost', x: gx, y: gy, label: String(o.ghost.key), cls: `ghost ${o.ghost.cls ?? ''}` });
  }
  return { nodes, edges };
}
