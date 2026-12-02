// Árvore binária de busca (ABB): busca, inserção e remoção.

import type { CodeSet } from '../core/ui';

export const bstPseudo: Record<'insert' | 'search' | 'remove', string[]> = {
  search: [
    'BUSCA(raiz, x):',
    '  n ← raiz',
    '  enquanto n ≠ nulo:',
    '    se x = n.chave: devolva n   // encontrou',
    '    se x < n.chave: n ← n.esq',
    '    senão: n ← n.dir',
    '  devolva nulo   // não está na árvore',
  ],
  insert: [
    'INSERE(raiz, x):',
    '  se raiz = nulo: devolva novo nó(x)',
    '  n ← raiz',
    '  repita:',
    '    se x = n.chave: devolva   // já existe',
    '    se x < n.chave:',
    '      se n.esq = nulo: n.esq ← novo nó(x); devolva',
    '      n ← n.esq',
    '    senão:',
    '      se n.dir = nulo: n.dir ← novo nó(x); devolva',
    '      n ← n.dir',
  ],
  remove: [
    'REMOVE(raiz, x):',
    '  n ← BUSCA(raiz, x); se n = nulo: devolva',
    '  se n não tem filhos: retire n',
    '  senão, se n tem um filho: ponha o filho no lugar de n',
    '  senão:   // dois filhos',
    '    s ← mínimo da subárvore direita (sucessor)',
    '    retire s do lugar dele (s tem no máximo filho direito)',
    '    ponha s no lugar de n',
  ],
};

export const bstCode: CodeSet = {
  c: `
#include <stdlib.h>

typedef struct No {
    int chave;
    struct No *esq, *dir;
} No;

static No *novo(int x) {
    No *n = malloc(sizeof(No));
    n->chave = x;
    n->esq = n->dir = NULL;
    return n;
}

/* Busca: desce à esquerda se x é menor, à direita se é maior. O(h). */
No *busca(No *raiz, int x) {
    while (raiz && raiz->chave != x)
        raiz = (x < raiz->chave) ? raiz->esq : raiz->dir;
    return raiz;
}

/* Inserção recursiva; devolve a (possivelmente nova) raiz da subárvore. */
No *insere(No *raiz, int x) {
    if (raiz == NULL) return novo(x);
    if (x < raiz->chave)      raiz->esq = insere(raiz->esq, x);
    else if (x > raiz->chave) raiz->dir = insere(raiz->dir, x);
    return raiz;                      /* chaves repetidas são ignoradas */
}

/* Remoção; devolve a nova raiz da subárvore. */
No *remove_no(No *raiz, int x) {
    if (raiz == NULL) return NULL;
    if (x < raiz->chave)      raiz->esq = remove_no(raiz->esq, x);
    else if (x > raiz->chave) raiz->dir = remove_no(raiz->dir, x);
    else {
        if (raiz->esq == NULL || raiz->dir == NULL) {   /* 0 ou 1 filho */
            No *filho = raiz->esq ? raiz->esq : raiz->dir;
            free(raiz);
            return filho;
        }
        /* dois filhos: copia o sucessor e o remove da subárvore direita */
        No *s = raiz->dir;
        while (s->esq) s = s->esq;
        raiz->chave = s->chave;
        raiz->dir = remove_no(raiz->dir, s->chave);
    }
    return raiz;
}
`,
  cpp: `
#include <memory>

// ABB com ponteiros inteligentes: a memória é liberada automaticamente.
class ABB {
    struct No {
        int chave;
        std::unique_ptr<No> esq, dir;
        explicit No(int c) : chave(c) {}
    };
    std::unique_ptr<No> raiz;

    static void insere(std::unique_ptr<No>& n, int x) {
        if (!n) { n = std::make_unique<No>(x); return; }
        if (x < n->chave) insere(n->esq, x);
        else if (x > n->chave) insere(n->dir, x);
    }

    static void remove(std::unique_ptr<No>& n, int x) {
        if (!n) return;
        if (x < n->chave) remove(n->esq, x);
        else if (x > n->chave) remove(n->dir, x);
        else if (!n->esq) n = std::move(n->dir);        // 0 ou 1 filho
        else if (!n->dir) n = std::move(n->esq);
        else {                                          // dois filhos
            No* s = n->dir.get();
            while (s->esq) s = s->esq.get();            // sucessor
            n->chave = s->chave;
            remove(n->dir, s->chave);
        }
    }

public:
    void insere(int x) { insere(raiz, x); }
    void remove(int x) { remove(raiz, x); }

    bool busca(int x) const {
        const No* n = raiz.get();
        while (n && n->chave != x) n = (x < n->chave) ? n->esq.get() : n->dir.get();
        return n != nullptr;
    }
};
`,
  java: `
public class ABB {
    private static class No {
        int chave;
        No esq, dir;
        No(int c) { chave = c; }
    }

    private No raiz;

    public boolean busca(int x) {
        No n = raiz;
        while (n != null && n.chave != x) n = (x < n.chave) ? n.esq : n.dir;
        return n != null;
    }

    public void insere(int x) { raiz = insere(raiz, x); }

    private No insere(No n, int x) {
        if (n == null) return new No(x);
        if (x < n.chave) n.esq = insere(n.esq, x);
        else if (x > n.chave) n.dir = insere(n.dir, x);
        return n;
    }

    public void remove(int x) { raiz = remove(raiz, x); }

    private No remove(No n, int x) {
        if (n == null) return null;
        if (x < n.chave) n.esq = remove(n.esq, x);
        else if (x > n.chave) n.dir = remove(n.dir, x);
        else {
            if (n.esq == null) return n.dir;        // 0 ou 1 filho
            if (n.dir == null) return n.esq;
            No s = n.dir;                            // dois filhos: sucessor
            while (s.esq != null) s = s.esq;
            n.chave = s.chave;
            n.dir = remove(n.dir, s.chave);
        }
        return n;
    }
}
`,
  python: `
from __future__ import annotations
from dataclasses import dataclass


@dataclass
class No:
    chave: int
    esq: No | None = None
    dir: No | None = None


def busca(raiz: No | None, x: int) -> No | None:
    """Desce à esquerda se x é menor, à direita se é maior. O(altura)."""
    while raiz and raiz.chave != x:
        raiz = raiz.esq if x < raiz.chave else raiz.dir
    return raiz


def insere(raiz: No | None, x: int) -> No:
    """Devolve a raiz da árvore com x inserido (repetidos são ignorados)."""
    if raiz is None:
        return No(x)
    if x < raiz.chave:
        raiz.esq = insere(raiz.esq, x)
    elif x > raiz.chave:
        raiz.dir = insere(raiz.dir, x)
    return raiz


def remove(raiz: No | None, x: int) -> No | None:
    """Devolve a raiz da árvore sem x."""
    if raiz is None:
        return None
    if x < raiz.chave:
        raiz.esq = remove(raiz.esq, x)
    elif x > raiz.chave:
        raiz.dir = remove(raiz.dir, x)
    else:
        if raiz.esq is None:          # 0 ou 1 filho
            return raiz.dir
        if raiz.dir is None:
            return raiz.esq
        s = raiz.dir                  # dois filhos: sucessor
        while s.esq:
            s = s.esq
        raiz.chave = s.chave
        raiz.dir = remove(raiz.dir, s.chave)
    return raiz
`,
  typescript: `
interface No {
  chave: number;
  esq: No | null;
  dir: No | null;
}

export function busca(raiz: No | null, x: number): No | null {
  while (raiz && raiz.chave !== x) raiz = x < raiz.chave ? raiz.esq : raiz.dir;
  return raiz;
}

export function insere(raiz: No | null, x: number): No {
  if (!raiz) return { chave: x, esq: null, dir: null };
  if (x < raiz.chave) raiz.esq = insere(raiz.esq, x);
  else if (x > raiz.chave) raiz.dir = insere(raiz.dir, x);
  return raiz; // chaves repetidas são ignoradas
}

export function remove(raiz: No | null, x: number): No | null {
  if (!raiz) return null;
  if (x < raiz.chave) raiz.esq = remove(raiz.esq, x);
  else if (x > raiz.chave) raiz.dir = remove(raiz.dir, x);
  else {
    if (!raiz.esq) return raiz.dir; // 0 ou 1 filho
    if (!raiz.dir) return raiz.esq;
    let s = raiz.dir; // dois filhos: sucessor = mínimo da direita
    while (s.esq) s = s.esq;
    raiz.chave = s.chave;
    raiz.dir = remove(raiz.dir, s.chave);
  }
  return raiz;
}
`,
};
