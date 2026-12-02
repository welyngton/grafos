// Busca em profundidade (DFS) recursiva em várias linguagens.
// Registra o tempo de descoberta d[] e de término f[] de cada vértice e o
// vetor pai[], que descreve a árvore de busca em profundidade.

import type { CodeSet } from '../core/ui';

export const dfsPseudo = [
  'DFS(G, s):',
  '  para cada vértice v de G: marca[v] ← falso; pai[v] ← nulo',
  '  tempo ← 0',
  '  VISITA(s)',
  'VISITA(u):',
  '  marca[u] ← verdadeiro; tempo ← tempo + 1; d[u] ← tempo',
  '  para cada vizinho v de u:',
  '    se não marca[v]:',
  '      pai[v] ← u   // (u, v) entra na árvore',
  '      VISITA(v)',
  '  tempo ← tempo + 1; f[u] ← tempo   // u terminou',
];

export const dfsCode: CodeSet = {
  c: `
#include <stdbool.h>

#define MAXV 100

typedef struct {
    int n;
    int grau[MAXV];
    int adj[MAXV][MAXV];
} Grafo;

static bool marca[MAXV];
static int pai[MAXV], d[MAXV], f[MAXV];
static int tempo;

/* Visita recursivamente tudo o que é alcançável a partir de u. */
static void visita(const Grafo *g, int u) {
    marca[u] = true;
    d[u] = ++tempo;                     /* tempo de descoberta */
    for (int i = 0; i < g->grau[u]; i++) {
        int v = g->adj[u][i];
        if (!marca[v]) {
            pai[v] = u;                 /* (u, v) entra na árvore */
            visita(g, v);
        }
    }
    f[u] = ++tempo;                     /* tempo de término */
}

/* Busca em profundidade a partir de s; o resultado fica em pai[], d[] e f[]. */
void dfs(const Grafo *g, int s) {
    for (int v = 0; v < g->n; v++) { marca[v] = false; pai[v] = -1; }
    tempo = 0;
    visita(g, s);
}
`,
  cpp: `
#include <functional>
#include <vector>

struct ResultadoDFS {
    std::vector<int> pai, d, f;   // árvore, descoberta e término
};

// Busca em profundidade recursiva a partir de s.
ResultadoDFS dfs(const std::vector<std::vector<int>>& adj, int s) {
    const int n = static_cast<int>(adj.size());
    ResultadoDFS r{std::vector<int>(n, -1), std::vector<int>(n, 0), std::vector<int>(n, 0)};
    std::vector<bool> marca(n, false);
    int tempo = 0;

    std::function<void(int)> visita = [&](int u) {
        marca[u] = true;
        r.d[u] = ++tempo;
        for (int v : adj[u]) {
            if (!marca[v]) {
                r.pai[v] = u;            // (u, v) entra na árvore
                visita(v);
            }
        }
        r.f[u] = ++tempo;
    };

    visita(s);
    return r;
}
`,
  java: `
import java.util.*;

public class BuscaEmProfundidade {
    private final List<List<Integer>> adj;
    private final boolean[] marca;
    public final int[] pai, d, f;      // árvore, descoberta e término
    private int tempo = 0;

    public BuscaEmProfundidade(List<List<Integer>> adj, int s) {
        this.adj = adj;
        int n = adj.size();
        marca = new boolean[n];
        pai = new int[n];
        d = new int[n];
        f = new int[n];
        Arrays.fill(pai, -1);
        visita(s);
    }

    /** Visita recursivamente tudo o que é alcançável a partir de u. */
    private void visita(int u) {
        marca[u] = true;
        d[u] = ++tempo;
        for (int v : adj.get(u)) {
            if (!marca[v]) {
                pai[v] = u;                // (u, v) entra na árvore
                visita(v);
            }
        }
        f[u] = ++tempo;
    }
}
`,
  python: `
import sys


def dfs(adj: list[list[int]], s: int):
    """Busca em profundidade recursiva a partir de s.

    Devolve (pai, d, f): árvore DFS, tempos de descoberta e de término.
    """
    sys.setrecursionlimit(10_000)
    n = len(adj)
    marca = [False] * n
    pai = [-1] * n
    d = [0] * n
    f = [0] * n
    tempo = 0

    def visita(u: int) -> None:
        nonlocal tempo
        marca[u] = True
        tempo += 1
        d[u] = tempo                 # descoberta
        for v in adj[u]:
            if not marca[v]:
                pai[v] = u           # (u, v) entra na árvore
                visita(v)
        tempo += 1
        f[u] = tempo                 # término

    visita(s)
    return pai, d, f
`,
  typescript: `
/** Busca em profundidade recursiva a partir de s. */
export function dfs(adj: number[][], s: number) {
  const n = adj.length;
  const marca = new Array<boolean>(n).fill(false);
  const pai = new Array<number>(n).fill(-1);
  const d = new Array<number>(n).fill(0); // tempo de descoberta
  const f = new Array<number>(n).fill(0); // tempo de término
  let tempo = 0;

  const visita = (u: number): void => {
    marca[u] = true;
    d[u] = ++tempo;
    for (const v of adj[u]) {
      if (!marca[v]) {
        pai[v] = u; // (u, v) entra na árvore
        visita(v);
      }
    }
    f[u] = ++tempo;
  };

  visita(s);
  return { pai, d, f };
}
`,
};
