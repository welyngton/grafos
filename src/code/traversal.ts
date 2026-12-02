// Percursos em árvore binária: pré-ordem, em-ordem, pós-ordem e por nível.

import type { CodeSet } from '../core/ui';

export type TraversalKind = 'pre' | 'in' | 'post' | 'level';

export const traversalPseudo: Record<TraversalKind, string[]> = {
  pre: [
    'PRE-ORDEM(n):',
    '  se n = nulo: devolva',
    '  visita(n)',
    '  PRE-ORDEM(n.esq)',
    '  PRE-ORDEM(n.dir)',
  ],
  in: [
    'EM-ORDEM(n):',
    '  se n = nulo: devolva',
    '  EM-ORDEM(n.esq)',
    '  visita(n)   // numa ABB sai em ordem crescente',
    '  EM-ORDEM(n.dir)',
  ],
  post: [
    'POS-ORDEM(n):',
    '  se n = nulo: devolva',
    '  POS-ORDEM(n.esq)',
    '  POS-ORDEM(n.dir)',
    '  visita(n)   // filhos antes do pai',
  ],
  level: [
    'POR-NIVEL(raiz):',
    '  F ← fila com a raiz',
    '  enquanto F não estiver vazia:',
    '    n ← desenfileira(F)',
    '    visita(n)',
    '    se n.esq ≠ nulo: enfileira(F, n.esq)',
    '    se n.dir ≠ nulo: enfileira(F, n.dir)',
  ],
};

export const traversalCode: CodeSet = {
  c: `
#include <stdio.h>

typedef struct No {
    int chave;
    struct No *esq, *dir;
} No;

void pre_ordem(No *n) {            /* raiz, esquerda, direita */
    if (!n) return;
    printf("%d ", n->chave);
    pre_ordem(n->esq);
    pre_ordem(n->dir);
}

void em_ordem(No *n) {             /* esquerda, raiz, direita */
    if (!n) return;
    em_ordem(n->esq);
    printf("%d ", n->chave);
    em_ordem(n->dir);
}

void pos_ordem(No *n) {            /* esquerda, direita, raiz */
    if (!n) return;
    pos_ordem(n->esq);
    pos_ordem(n->dir);
    printf("%d ", n->chave);
}

/* Por nível: é a busca em largura aplicada a uma árvore. */
void por_nivel(No *raiz) {
    No *fila[1000];
    int ini = 0, fim = 0;
    if (raiz) fila[fim++] = raiz;
    while (ini < fim) {
        No *n = fila[ini++];
        printf("%d ", n->chave);
        if (n->esq) fila[fim++] = n->esq;
        if (n->dir) fila[fim++] = n->dir;
    }
}
`,
  cpp: `
#include <functional>
#include <queue>
#include <vector>

struct No {
    int chave;
    No *esq = nullptr, *dir = nullptr;
};

using Visita = std::function<void(No*)>;

void preOrdem(No* n, const Visita& f) { if (!n) return; f(n); preOrdem(n->esq, f); preOrdem(n->dir, f); }
void emOrdem (No* n, const Visita& f) { if (!n) return; emOrdem(n->esq, f); f(n); emOrdem(n->dir, f); }
void posOrdem(No* n, const Visita& f) { if (!n) return; posOrdem(n->esq, f); posOrdem(n->dir, f); f(n); }

// Por nível: busca em largura na árvore.
void porNivel(No* raiz, const Visita& f) {
    std::queue<No*> fila;
    if (raiz) fila.push(raiz);
    while (!fila.empty()) {
        No* n = fila.front(); fila.pop();
        f(n);
        if (n->esq) fila.push(n->esq);
        if (n->dir) fila.push(n->dir);
    }
}
`,
  java: `
import java.util.*;
import java.util.function.Consumer;

public class Percursos {
    static class No {
        int chave;
        No esq, dir;
    }

    static void preOrdem(No n, Consumer<No> visita) {
        if (n == null) return;
        visita.accept(n);
        preOrdem(n.esq, visita);
        preOrdem(n.dir, visita);
    }

    static void emOrdem(No n, Consumer<No> visita) {
        if (n == null) return;
        emOrdem(n.esq, visita);
        visita.accept(n);
        emOrdem(n.dir, visita);
    }

    static void posOrdem(No n, Consumer<No> visita) {
        if (n == null) return;
        posOrdem(n.esq, visita);
        posOrdem(n.dir, visita);
        visita.accept(n);
    }

    /** Por nível: busca em largura na árvore. */
    static void porNivel(No raiz, Consumer<No> visita) {
        Deque<No> fila = new ArrayDeque<>();
        if (raiz != null) fila.add(raiz);
        while (!fila.isEmpty()) {
            No n = fila.poll();
            visita.accept(n);
            if (n.esq != null) fila.add(n.esq);
            if (n.dir != null) fila.add(n.dir);
        }
    }
}
`,
  python: `
from collections import deque


def pre_ordem(n):
    """Raiz, esquerda, direita (gerador)."""
    if n:
        yield n.chave
        yield from pre_ordem(n.esq)
        yield from pre_ordem(n.dir)


def em_ordem(n):
    """Esquerda, raiz, direita: numa ABB, ordem crescente."""
    if n:
        yield from em_ordem(n.esq)
        yield n.chave
        yield from em_ordem(n.dir)


def pos_ordem(n):
    """Esquerda, direita, raiz: útil para liberar a árvore."""
    if n:
        yield from pos_ordem(n.esq)
        yield from pos_ordem(n.dir)
        yield n.chave


def por_nivel(raiz):
    """Busca em largura na árvore."""
    fila = deque([raiz] if raiz else [])
    while fila:
        n = fila.popleft()
        yield n.chave
        if n.esq:
            fila.append(n.esq)
        if n.dir:
            fila.append(n.dir)


# Exemplo: print(list(em_ordem(raiz)))
`,
  typescript: `
interface No {
  chave: number;
  esq: No | null;
  dir: No | null;
}

export function* preOrdem(n: No | null): Generator<number> {
  if (!n) return;
  yield n.chave;
  yield* preOrdem(n.esq);
  yield* preOrdem(n.dir);
}

export function* emOrdem(n: No | null): Generator<number> {
  if (!n) return;
  yield* emOrdem(n.esq);
  yield n.chave;
  yield* emOrdem(n.dir);
}

export function* posOrdem(n: No | null): Generator<number> {
  if (!n) return;
  yield* posOrdem(n.esq);
  yield* posOrdem(n.dir);
  yield n.chave;
}

/** Por nível: busca em largura na árvore. */
export function* porNivel(raiz: No | null): Generator<number> {
  const fila: No[] = raiz ? [raiz] : [];
  for (let i = 0; i < fila.length; i++) {
    const n = fila[i];
    yield n.chave;
    if (n.esq) fila.push(n.esq);
    if (n.dir) fila.push(n.dir);
  }
}

// Exemplo: console.log([...emOrdem(raiz)]);
`,
};
