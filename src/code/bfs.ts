// Busca em largura (BFS) em várias linguagens.
// Todas as versões usam lista de adjacência, partem do vértice s e devolvem
// o vetor pai[], que descreve a árvore de busca em largura.

import type { CodeSet } from '../core/ui';

export const bfsPseudo = [
  'BFS(G, s):',
  '  para cada vértice v de G: marca[v] ← falso; pai[v] ← nulo',
  '  marca[s] ← verdadeiro; dist[s] ← 0',
  '  F ← fila vazia; enfileira(F, s)',
  '  enquanto F não estiver vazia:',
  '    u ← desenfileira(F)',
  '    para cada vizinho v de u:',
  '      se não marca[v]:',
  '        marca[v] ← verdadeiro; pai[v] ← u',
  '        dist[v] ← dist[u] + 1   // (u, v) entra na árvore',
  '        enfileira(F, v)',
  '  devolva pai, dist   // pai[] descreve a árvore BFS',
];

export const bfsCode: CodeSet = {
  c: `
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define MAXV 100

/* Grafo por lista de adjacência: adj[u][0..grau[u]-1] são os vizinhos de u. */
typedef struct {
    int n;                 /* número de vértices */
    int grau[MAXV];        /* quantidade de vizinhos de cada vértice */
    int adj[MAXV][MAXV];   /* vizinhos de cada vértice */
} Grafo;

/*
 * Busca em largura a partir de s.
 * Ao final, pai[v] é o pai de v na árvore BFS (-1 para a raiz ou para
 * vértices inalcançáveis) e dist[v] é o número de arestas de s até v.
 */
void bfs(const Grafo *g, int s, int pai[], int dist[]) {
    bool marca[MAXV] = { false };
    int fila[MAXV];
    int ini = 0, fim = 0;          /* fila circular não é necessária: cada vértice entra uma vez */

    for (int v = 0; v < g->n; v++) { pai[v] = -1; dist[v] = -1; }

    marca[s] = true;
    dist[s] = 0;
    fila[fim++] = s;               /* enfileira s */

    while (ini < fim) {            /* enquanto a fila não estiver vazia */
        int u = fila[ini++];       /* desenfileira */
        for (int i = 0; i < g->grau[u]; i++) {
            int v = g->adj[u][i];
            if (!marca[v]) {       /* vizinho ainda não descoberto */
                marca[v] = true;
                pai[v] = u;        /* a aresta (u, v) entra na árvore */
                dist[v] = dist[u] + 1;
                fila[fim++] = v;
            }
        }
    }
}
`,
  cpp: `
#include <queue>
#include <vector>

// Busca em largura a partir de s.
// Devolve pai[v]: o pai de v na árvore BFS (-1 para a raiz ou inalcançável).
// dist[v] recebe o número de arestas do caminho mais curto de s até v.
std::vector<int> bfs(const std::vector<std::vector<int>>& adj, int s,
                     std::vector<int>& dist) {
    const int n = static_cast<int>(adj.size());
    std::vector<int> pai(n, -1);
    std::vector<bool> marca(n, false);
    dist.assign(n, -1);

    std::queue<int> fila;
    marca[s] = true;
    dist[s] = 0;
    fila.push(s);

    while (!fila.empty()) {
        int u = fila.front();
        fila.pop();                       // desenfileira
        for (int v : adj[u]) {            // vizinhos em ordem
            if (!marca[v]) {
                marca[v] = true;
                pai[v] = u;               // (u, v) entra na árvore
                dist[v] = dist[u] + 1;
                fila.push(v);
            }
        }
    }
    return pai;
}
`,
  java: `
import java.util.*;

public class BuscaEmLargura {

    /**
     * Busca em largura a partir de s.
     *
     * @param adj  lista de adjacência: adj.get(u) contém os vizinhos de u
     * @param s    vértice de origem (raiz da árvore)
     * @param dist recebe a distância (em arestas) de s a cada vértice
     * @return pai[v] na árvore BFS (-1 para a raiz ou vértice inalcançável)
     */
    public static int[] bfs(List<List<Integer>> adj, int s, int[] dist) {
        int n = adj.size();
        int[] pai = new int[n];
        boolean[] marca = new boolean[n];
        Arrays.fill(pai, -1);
        Arrays.fill(dist, -1);

        Deque<Integer> fila = new ArrayDeque<>();
        marca[s] = true;
        dist[s] = 0;
        fila.addLast(s);

        while (!fila.isEmpty()) {
            int u = fila.removeFirst();          // desenfileira
            for (int v : adj.get(u)) {
                if (!marca[v]) {
                    marca[v] = true;
                    pai[v] = u;                  // (u, v) entra na árvore
                    dist[v] = dist[u] + 1;
                    fila.addLast(v);
                }
            }
        }
        return pai;
    }
}
`,
  python: `
from collections import deque


def bfs(adj: list[list[int]], s: int) -> tuple[list[int], list[int]]:
    """Busca em largura a partir de s.

    adj[u] é a lista de vizinhos de u.
    Devolve (pai, dist):
      pai[v]  -> pai de v na árvore BFS (-1 para a raiz ou inalcançável)
      dist[v] -> número de arestas do caminho mais curto de s até v
    """
    n = len(adj)
    pai = [-1] * n
    dist = [-1] * n
    marca = [False] * n

    marca[s] = True
    dist[s] = 0
    fila = deque([s])

    while fila:                    # enquanto a fila não estiver vazia
        u = fila.popleft()         # desenfileira
        for v in adj[u]:
            if not marca[v]:
                marca[v] = True
                pai[v] = u         # (u, v) entra na árvore
                dist[v] = dist[u] + 1
                fila.append(v)

    return pai, dist
`,
  typescript: `
/**
 * Busca em largura a partir de s.
 * @param adj adj[u] é a lista de vizinhos de u
 * @returns pai[v] na árvore BFS (-1 para a raiz ou inalcançável) e dist[v]
 */
export function bfs(adj: number[][], s: number): { pai: number[]; dist: number[] } {
  const n = adj.length;
  const pai = new Array<number>(n).fill(-1);
  const dist = new Array<number>(n).fill(-1);
  const marca = new Array<boolean>(n).fill(false);

  // Fila simples com índice de início: cada vértice entra no máximo uma vez,
  // então não precisamos de shift() (que custa O(n)).
  const fila: number[] = [s];
  let ini = 0;
  marca[s] = true;
  dist[s] = 0;

  while (ini < fila.length) {
    const u = fila[ini++]; // desenfileira
    for (const v of adj[u]) {
      if (!marca[v]) {
        marca[v] = true;
        pai[v] = u; // (u, v) entra na árvore
        dist[v] = dist[u] + 1;
        fila.push(v);
      }
    }
  }
  return { pai, dist };
}
`,
};
