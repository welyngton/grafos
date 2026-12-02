// Árvore geradora mínima: algoritmos de Prim e de Kruskal.

import type { CodeSet } from '../core/ui';

export const primPseudo = [
  'PRIM(G, s):',
  '  naArvore[s] ← verdadeiro; T ← ∅',
  '  H ← heap mínimo com as arestas que saem de s',
  '  enquanto H não estiver vazio:',
  '    (u, v, p) ← extrai-mínimo(H)',
  '    se naArvore[v]: continue   // formaria ciclo',
  '    naArvore[v] ← verdadeiro; T ← T ∪ {(u, v)}',
  '    para cada aresta (v, x, p\') com x fora da árvore:',
  '      insere(H, (v, x, p\'))',
  '  devolva T',
];

export const kruskalPseudo = [
  'KRUSKAL(G):',
  '  T ← ∅',
  '  ordene as arestas de G por peso crescente',
  '  para cada vértice v: CRIA-CONJUNTO(v)',
  '  para cada aresta (u, v) na ordem:',
  '    se ACHA(u) ≠ ACHA(v):   // estão em componentes diferentes',
  '      T ← T ∪ {(u, v)}',
  '      UNE(u, v)',
  '    senão: descarta (formaria ciclo)',
  '  devolva T',
];

export const primCode: CodeSet = {
  c: `
#include <stdbool.h>
#include <limits.h>

#define MAXV 100
#define SEM_ARESTA 0

/*
 * Prim com matriz de adjacência, versão O(V²) sem heap: a cada passo
 * escolhe o vértice fora da árvore com a aresta mais leve até ela.
 * peso[u][v] == 0 significa que não há aresta.
 * Ao final, pai[v] é o vizinho de v na árvore (-1 para a raiz).
 * Devolve o custo total da árvore.
 */
int prim(int n, int peso[MAXV][MAXV], int s, int pai[]) {
    int chave[MAXV];          /* menor peso que liga v à árvore */
    bool naArvore[MAXV];
    int total = 0;

    for (int v = 0; v < n; v++) { chave[v] = INT_MAX; pai[v] = -1; naArvore[v] = false; }
    chave[s] = 0;

    for (int k = 0; k < n; k++) {
        int u = -1;
        for (int v = 0; v < n; v++)               /* extrai o mínimo */
            if (!naArvore[v] && (u == -1 || chave[v] < chave[u])) u = v;
        if (chave[u] == INT_MAX) break;           /* grafo desconexo */
        naArvore[u] = true;
        total += chave[u];
        for (int v = 0; v < n; v++)               /* atualiza vizinhos */
            if (peso[u][v] != SEM_ARESTA && !naArvore[v] && peso[u][v] < chave[v]) {
                chave[v] = peso[u][v];
                pai[v] = u;
            }
    }
    return total;
}
`,
  cpp: `
#include <queue>
#include <tuple>
#include <vector>

using Aresta = std::pair<int, int>;  // (vizinho, peso)

// Prim com fila de prioridade: O(E log E).
// Devolve pai[v] na árvore geradora mínima (-1 para a raiz).
std::vector<int> prim(const std::vector<std::vector<Aresta>>& adj, int s) {
    const int n = static_cast<int>(adj.size());
    std::vector<int> pai(n, -1);
    std::vector<bool> naArvore(n, false);
    // (peso, origem, destino); greater<> transforma em heap mínimo
    using Item = std::tuple<int, int, int>;
    std::priority_queue<Item, std::vector<Item>, std::greater<>> heap;

    naArvore[s] = true;
    for (auto [x, p] : adj[s]) heap.emplace(p, s, x);

    while (!heap.empty()) {
        auto [p, u, v] = heap.top();
        heap.pop();
        if (naArvore[v]) continue;         // formaria ciclo
        naArvore[v] = true;
        pai[v] = u;                        // (u, v) entra na árvore
        for (auto [x, px] : adj[v])
            if (!naArvore[x]) heap.emplace(px, v, x);
    }
    return pai;
}
`,
  java: `
import java.util.*;

public class Prim {
    /** Aresta de u para v com peso p. */
    record Aresta(int u, int v, int p) {}

    /**
     * Prim com fila de prioridade: O(E log E).
     * adj.get(u) contém as arestas que saem de u.
     * Devolve as arestas da árvore geradora mínima.
     */
    public static List<Aresta> prim(List<List<Aresta>> adj, int s) {
        boolean[] naArvore = new boolean[adj.size()];
        PriorityQueue<Aresta> heap = new PriorityQueue<>(Comparator.comparingInt(Aresta::p));
        List<Aresta> arvore = new ArrayList<>();

        naArvore[s] = true;
        heap.addAll(adj.get(s));

        while (!heap.isEmpty()) {
            Aresta e = heap.poll();             // aresta mais leve
            if (naArvore[e.v()]) continue;      // formaria ciclo
            naArvore[e.v()] = true;
            arvore.add(e);
            for (Aresta x : adj.get(e.v()))
                if (!naArvore[x.v()]) heap.add(x);
        }
        return arvore;
    }
}
`,
  python: `
import heapq


def prim(adj: list[list[tuple[int, int]]], s: int = 0):
    """Prim com heap: O(E log E).

    adj[u] é uma lista de pares (v, peso).
    Devolve a lista de arestas (u, v, peso) da árvore geradora mínima.
    """
    na_arvore = [False] * len(adj)
    na_arvore[s] = True
    heap = [(p, s, v) for v, p in adj[s]]
    heapq.heapify(heap)
    arvore = []

    while heap:
        p, u, v = heapq.heappop(heap)       # aresta mais leve
        if na_arvore[v]:
            continue                        # formaria ciclo
        na_arvore[v] = True
        arvore.append((u, v, p))
        for x, px in adj[v]:
            if not na_arvore[x]:
                heapq.heappush(heap, (px, v, x))

    return arvore
`,
  typescript: `
type Aresta = { u: number; v: number; p: number };

/**
 * Prim. Para manter o exemplo curto, a "fila de prioridade" é um vetor
 * ordenado; em produção use um heap binário (veja a página de Heap).
 */
export function prim(adj: Aresta[][], s = 0): Aresta[] {
  const naArvore = new Array<boolean>(adj.length).fill(false);
  const fronteira: Aresta[] = [...adj[s]];
  const arvore: Aresta[] = [];
  naArvore[s] = true;

  while (fronteira.length) {
    fronteira.sort((a, b) => a.p - b.p);
    const e = fronteira.shift()!; // aresta mais leve
    if (naArvore[e.v]) continue; // formaria ciclo
    naArvore[e.v] = true;
    arvore.push(e);
    for (const x of adj[e.v]) if (!naArvore[x.v]) fronteira.push(x);
  }
  return arvore;
}
`,
};

export const kruskalCode: CodeSet = {
  c: `
#include <stdlib.h>

typedef struct { int u, v, p; } Aresta;

static int pai[1000], rank_[1000];

/* União-busca (union-find) com compressão de caminho e união por posto. */
static int acha(int x) {
    if (pai[x] != x) pai[x] = acha(pai[x]);
    return pai[x];
}
static void une(int a, int b) {
    a = acha(a); b = acha(b);
    if (rank_[a] < rank_[b]) { int t = a; a = b; b = t; }
    pai[b] = a;
    if (rank_[a] == rank_[b]) rank_[a]++;
}

static int compara(const void *x, const void *y) {
    return ((const Aresta *)x)->p - ((const Aresta *)y)->p;
}

/* Preenche arvore[] com as arestas escolhidas; devolve quantas são. */
int kruskal(int n, Aresta e[], int m, Aresta arvore[]) {
    int k = 0;
    qsort(e, m, sizeof(Aresta), compara);     /* peso crescente */
    for (int v = 0; v < n; v++) { pai[v] = v; rank_[v] = 0; }
    for (int i = 0; i < m && k < n - 1; i++) {
        if (acha(e[i].u) != acha(e[i].v)) {   /* não forma ciclo */
            arvore[k++] = e[i];
            une(e[i].u, e[i].v);
        }
    }
    return k;
}
`,
  cpp: `
#include <algorithm>
#include <numeric>
#include <vector>

struct Aresta { int u, v, p; };

// União-busca com compressão de caminho.
struct UniaoBusca {
    std::vector<int> pai;
    explicit UniaoBusca(int n) : pai(n) { std::iota(pai.begin(), pai.end(), 0); }
    int acha(int x) { return pai[x] == x ? x : pai[x] = acha(pai[x]); }
    bool une(int a, int b) {
        a = acha(a); b = acha(b);
        if (a == b) return false;    // já estavam no mesmo componente
        pai[b] = a;
        return true;
    }
};

std::vector<Aresta> kruskal(int n, std::vector<Aresta> arestas) {
    std::sort(arestas.begin(), arestas.end(),
              [](const Aresta& a, const Aresta& b) { return a.p < b.p; });
    UniaoBusca ub(n);
    std::vector<Aresta> arvore;
    for (const Aresta& e : arestas)
        if (ub.une(e.u, e.v)) arvore.push_back(e);   // não forma ciclo
    return arvore;
}
`,
  java: `
import java.util.*;

public class Kruskal {
    record Aresta(int u, int v, int p) {}

    private static int[] pai;

    private static int acha(int x) {          // com compressão de caminho
        return pai[x] == x ? x : (pai[x] = acha(pai[x]));
    }

    public static List<Aresta> kruskal(int n, List<Aresta> arestas) {
        List<Aresta> ordenadas = new ArrayList<>(arestas);
        ordenadas.sort(Comparator.comparingInt(Aresta::p));
        pai = new int[n];
        for (int v = 0; v < n; v++) pai[v] = v;   // CRIA-CONJUNTO

        List<Aresta> arvore = new ArrayList<>();
        for (Aresta e : ordenadas) {
            int a = acha(e.u()), b = acha(e.v());
            if (a != b) {                         // componentes diferentes
                arvore.add(e);
                pai[b] = a;                       // UNE
            }
        }
        return arvore;
    }
}
`,
  python: `
def kruskal(n: int, arestas: list[tuple[int, int, int]]):
    """Kruskal com união-busca.

    arestas: lista de (u, v, peso). Devolve as arestas da árvore (floresta)
    geradora mínima.
    """
    pai = list(range(n))                  # CRIA-CONJUNTO para cada vértice

    def acha(x: int) -> int:
        while pai[x] != x:
            pai[x] = pai[pai[x]]          # compressão de caminho (por halving)
            x = pai[x]
        return x

    arvore = []
    for u, v, p in sorted(arestas, key=lambda e: e[2]):
        a, b = acha(u), acha(v)
        if a != b:                        # não forma ciclo
            arvore.append((u, v, p))
            pai[b] = a                    # UNE
    return arvore
`,
  typescript: `
type Aresta = { u: number; v: number; p: number };

export function kruskal(n: number, arestas: Aresta[]): Aresta[] {
  const pai = Array.from({ length: n }, (_, i) => i); // CRIA-CONJUNTO
  const acha = (x: number): number => (pai[x] === x ? x : (pai[x] = acha(pai[x])));

  const arvore: Aresta[] = [];
  for (const e of [...arestas].sort((a, b) => a.p - b.p)) {
    const a = acha(e.u);
    const b = acha(e.v);
    if (a !== b) {
      arvore.push(e); // componentes diferentes: não forma ciclo
      pai[b] = a; // UNE
    }
  }
  return arvore;
}
`,
};
