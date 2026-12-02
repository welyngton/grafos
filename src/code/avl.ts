// Árvore AVL: inserção com rotações para manter o balanceamento.

import type { CodeSet } from '../core/ui';

export const avlPseudo = [
  'INSERE-AVL(n, x):',
  '  se n = nulo: devolva novo nó(x)',
  '  se x < n.chave: n.esq ← INSERE-AVL(n.esq, x)',
  '  senão se x > n.chave: n.dir ← INSERE-AVL(n.dir, x)',
  '  n.altura ← 1 + max(altura(n.esq), altura(n.dir))',
  '  fb ← altura(n.esq) − altura(n.dir)   // fator de balanceamento',
  '  se fb > 1 e x < n.esq.chave: devolva ROTAÇÃO-DIREITA(n)        // caso EE',
  '  se fb < −1 e x > n.dir.chave: devolva ROTAÇÃO-ESQUERDA(n)      // caso DD',
  '  se fb > 1: n.esq ← ROTAÇÃO-ESQUERDA(n.esq); devolva ROTAÇÃO-DIREITA(n)   // ED',
  '  se fb < −1: n.dir ← ROTAÇÃO-DIREITA(n.dir); devolva ROTAÇÃO-ESQUERDA(n)  // DE',
  '  devolva n',
];

export const avlCode: CodeSet = {
  c: `
#include <stdlib.h>

typedef struct No {
    int chave, altura;           /* altura de uma folha = 1 */
    struct No *esq, *dir;
} No;

static int altura(No *n) { return n ? n->altura : 0; }
static int max(int a, int b) { return a > b ? a : b; }
static void atualiza(No *n) { n->altura = 1 + max(altura(n->esq), altura(n->dir)); }
static int fb(No *n) { return altura(n->esq) - altura(n->dir); }

/*      y               x
 *     / \             / \
 *    x   C   ==>     A   y
 *   / \                 / \
 *  A   B               B   C      */
static No *rot_direita(No *y) {
    No *x = y->esq;
    y->esq = x->dir;
    x->dir = y;
    atualiza(y);
    atualiza(x);
    return x;
}

static No *rot_esquerda(No *x) {   /* espelho da rotação à direita */
    No *y = x->dir;
    x->dir = y->esq;
    y->esq = x;
    atualiza(x);
    atualiza(y);
    return y;
}

No *insere(No *n, int x) {
    if (n == NULL) {
        n = malloc(sizeof(No));
        n->chave = x; n->altura = 1; n->esq = n->dir = NULL;
        return n;
    }
    if (x < n->chave)      n->esq = insere(n->esq, x);
    else if (x > n->chave) n->dir = insere(n->dir, x);
    else return n;                              /* repetido */

    atualiza(n);
    int b = fb(n);
    if (b > 1 && x < n->esq->chave)  return rot_direita(n);            /* EE */
    if (b < -1 && x > n->dir->chave) return rot_esquerda(n);           /* DD */
    if (b > 1)  { n->esq = rot_esquerda(n->esq); return rot_direita(n); }  /* ED */
    if (b < -1) { n->dir = rot_direita(n->dir);  return rot_esquerda(n); } /* DE */
    return n;
}
`,
  cpp: `
#include <algorithm>

struct No {
    int chave, altura = 1;
    No *esq = nullptr, *dir = nullptr;
    explicit No(int c) : chave(c) {}
};

int altura(No* n) { return n ? n->altura : 0; }
void atualiza(No* n) { n->altura = 1 + std::max(altura(n->esq), altura(n->dir)); }
int fb(No* n) { return altura(n->esq) - altura(n->dir); }

No* rotDireita(No* y) {
    No* x = y->esq;
    y->esq = x->dir;
    x->dir = y;
    atualiza(y); atualiza(x);
    return x;
}

No* rotEsquerda(No* x) {
    No* y = x->dir;
    x->dir = y->esq;
    y->esq = x;
    atualiza(x); atualiza(y);
    return y;
}

No* insere(No* n, int x) {
    if (!n) return new No(x);
    if (x < n->chave) n->esq = insere(n->esq, x);
    else if (x > n->chave) n->dir = insere(n->dir, x);
    else return n;

    atualiza(n);
    int b = fb(n);
    if (b > 1 && x < n->esq->chave) return rotDireita(n);                  // EE
    if (b < -1 && x > n->dir->chave) return rotEsquerda(n);                // DD
    if (b > 1)  { n->esq = rotEsquerda(n->esq); return rotDireita(n); }    // ED
    if (b < -1) { n->dir = rotDireita(n->dir);  return rotEsquerda(n); }   // DE
    return n;
}
`,
  java: `
public class AVL {
    static class No {
        int chave, altura = 1;
        No esq, dir;
        No(int c) { chave = c; }
    }

    private No raiz;

    private static int altura(No n) { return n == null ? 0 : n.altura; }
    private static void atualiza(No n) { n.altura = 1 + Math.max(altura(n.esq), altura(n.dir)); }
    private static int fb(No n) { return altura(n.esq) - altura(n.dir); }

    private static No rotDireita(No y) {
        No x = y.esq;
        y.esq = x.dir;
        x.dir = y;
        atualiza(y); atualiza(x);
        return x;
    }

    private static No rotEsquerda(No x) {
        No y = x.dir;
        x.dir = y.esq;
        y.esq = x;
        atualiza(x); atualiza(y);
        return y;
    }

    public void insere(int x) { raiz = insere(raiz, x); }

    private static No insere(No n, int x) {
        if (n == null) return new No(x);
        if (x < n.chave) n.esq = insere(n.esq, x);
        else if (x > n.chave) n.dir = insere(n.dir, x);
        else return n;

        atualiza(n);
        int b = fb(n);
        if (b > 1 && x < n.esq.chave) return rotDireita(n);                 // EE
        if (b < -1 && x > n.dir.chave) return rotEsquerda(n);               // DD
        if (b > 1)  { n.esq = rotEsquerda(n.esq); return rotDireita(n); }   // ED
        if (b < -1) { n.dir = rotDireita(n.dir);  return rotEsquerda(n); }  // DE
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
    altura: int = 1                     # folha tem altura 1


def altura(n: No | None) -> int:
    return n.altura if n else 0


def atualiza(n: No) -> None:
    n.altura = 1 + max(altura(n.esq), altura(n.dir))


def fb(n: No) -> int:
    """Fator de balanceamento: altura esquerda - altura direita."""
    return altura(n.esq) - altura(n.dir)


def rot_direita(y: No) -> No:
    x = y.esq
    y.esq, x.dir = x.dir, y
    atualiza(y)
    atualiza(x)
    return x


def rot_esquerda(x: No) -> No:
    y = x.dir
    x.dir, y.esq = y.esq, x
    atualiza(x)
    atualiza(y)
    return y


def insere(n: No | None, x: int) -> No:
    if n is None:
        return No(x)
    if x < n.chave:
        n.esq = insere(n.esq, x)
    elif x > n.chave:
        n.dir = insere(n.dir, x)
    else:
        return n                        # repetido

    atualiza(n)
    b = fb(n)
    if b > 1 and x < n.esq.chave:       # caso esquerda-esquerda
        return rot_direita(n)
    if b < -1 and x > n.dir.chave:      # caso direita-direita
        return rot_esquerda(n)
    if b > 1:                           # caso esquerda-direita
        n.esq = rot_esquerda(n.esq)
        return rot_direita(n)
    if b < -1:                          # caso direita-esquerda
        n.dir = rot_direita(n.dir)
        return rot_esquerda(n)
    return n
`,
  typescript: `
interface No {
  chave: number;
  altura: number; // folha = 1
  esq: No | null;
  dir: No | null;
}

const altura = (n: No | null) => (n ? n.altura : 0);
const atualiza = (n: No) => { n.altura = 1 + Math.max(altura(n.esq), altura(n.dir)); };
const fb = (n: No) => altura(n.esq) - altura(n.dir);

function rotDireita(y: No): No {
  const x = y.esq!;
  y.esq = x.dir;
  x.dir = y;
  atualiza(y);
  atualiza(x);
  return x;
}

function rotEsquerda(x: No): No {
  const y = x.dir!;
  x.dir = y.esq;
  y.esq = x;
  atualiza(x);
  atualiza(y);
  return y;
}

export function insere(n: No | null, x: number): No {
  if (!n) return { chave: x, altura: 1, esq: null, dir: null };
  if (x < n.chave) n.esq = insere(n.esq, x);
  else if (x > n.chave) n.dir = insere(n.dir, x);
  else return n;

  atualiza(n);
  const b = fb(n);
  if (b > 1 && x < n.esq!.chave) return rotDireita(n); // EE
  if (b < -1 && x > n.dir!.chave) return rotEsquerda(n); // DD
  if (b > 1) { n.esq = rotEsquerda(n.esq!); return rotDireita(n); } // ED
  if (b < -1) { n.dir = rotDireita(n.dir!); return rotEsquerda(n); } // DE
  return n;
}
`,
};
