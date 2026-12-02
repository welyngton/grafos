// Heap binário mínimo guardado em vetor: inserção, extração e construção.
// Filhos de i: 2i+1 e 2i+2. Pai de i: ⌊(i−1)/2⌋.

import type { CodeSet } from '../core/ui';

export const heapPseudo: Record<'insert' | 'extract' | 'build', string[]> = {
  insert: [
    'INSERE(H, x):',
    '  H[n] ← x; i ← n; n ← n + 1',
    '  enquanto i > 0 e H[pai(i)] > H[i]:   // sobe',
    '    troca H[i] e H[pai(i)]',
    '    i ← pai(i)',
  ],
  extract: [
    'EXTRAI-MÍNIMO(H):',
    '  min ← H[0]',
    '  H[0] ← H[n−1]; n ← n − 1',
    '  DESCE(H, 0)',
    '  devolva min',
    'DESCE(H, i):',
    '  m ← o menor entre i, esq(i) e dir(i)',
    '  se m ≠ i: troca H[i] e H[m]; DESCE(H, m)',
  ],
  build: [
    'CONSTRÓI-HEAP(H):',
    '  para i ← ⌊n/2⌋ − 1 até 0:   // do último pai até a raiz',
    '    DESCE(H, i)',
    'DESCE(H, i):',
    '  m ← o menor entre i, esq(i) e dir(i)',
    '  se m ≠ i: troca H[i] e H[m]; DESCE(H, m)',
  ],
};

export const heapCode: CodeSet = {
  c: `
#define MAX 1000

typedef struct {
    int v[MAX];
    int n;          /* quantidade de elementos */
} Heap;

#define PAI(i) (((i) - 1) / 2)
#define ESQ(i) (2 * (i) + 1)
#define DIR(i) (2 * (i) + 2)

static void troca(int *a, int *b) { int t = *a; *a = *b; *b = t; }

/* Faz v[i] subir enquanto for menor que o pai. O(log n). */
static void sobe(Heap *h, int i) {
    while (i > 0 && h->v[PAI(i)] > h->v[i]) {
        troca(&h->v[i], &h->v[PAI(i)]);
        i = PAI(i);
    }
}

/* Faz v[i] descer enquanto for maior que algum filho. O(log n). */
static void desce(Heap *h, int i) {
    for (;;) {
        int m = i;
        if (ESQ(i) < h->n && h->v[ESQ(i)] < h->v[m]) m = ESQ(i);
        if (DIR(i) < h->n && h->v[DIR(i)] < h->v[m]) m = DIR(i);
        if (m == i) return;
        troca(&h->v[i], &h->v[m]);
        i = m;
    }
}

void insere(Heap *h, int x) { h->v[h->n] = x; sobe(h, h->n++); }

int extrai_minimo(Heap *h) {          /* supõe h->n > 0 */
    int min = h->v[0];
    h->v[0] = h->v[--h->n];
    desce(h, 0);
    return min;
}

/* Constrói o heap em O(n) a partir de um vetor qualquer. */
void constroi(Heap *h) {
    for (int i = h->n / 2 - 1; i >= 0; i--) desce(h, i);
}
`,
  cpp: `
#include <stdexcept>
#include <utility>
#include <vector>

// Heap mínimo. (A biblioteca padrão já oferece std::priority_queue;
// aqui a implementação é explícita para fins didáticos.)
class HeapMin {
    std::vector<int> v;

    void sobe(size_t i) {
        while (i > 0 && v[(i - 1) / 2] > v[i]) {
            std::swap(v[i], v[(i - 1) / 2]);
            i = (i - 1) / 2;
        }
    }
    void desce(size_t i) {
        for (;;) {
            size_t m = i, e = 2 * i + 1, d = 2 * i + 2;
            if (e < v.size() && v[e] < v[m]) m = e;
            if (d < v.size() && v[d] < v[m]) m = d;
            if (m == i) return;
            std::swap(v[i], v[m]);
            i = m;
        }
    }

public:
    HeapMin() = default;
    explicit HeapMin(std::vector<int> dados) : v(std::move(dados)) {   // O(n)
        for (size_t i = v.size() / 2; i-- > 0;) desce(i);
    }
    void insere(int x) { v.push_back(x); sobe(v.size() - 1); }
    int extraiMinimo() {
        if (v.empty()) throw std::out_of_range("heap vazio");
        int min = v[0];
        v[0] = v.back();
        v.pop_back();
        if (!v.empty()) desce(0);
        return min;
    }
    bool vazio() const { return v.empty(); }
};
`,
  java: `
import java.util.*;

public class HeapMin {
    private final List<Integer> v = new ArrayList<>();

    private void troca(int i, int j) { Collections.swap(v, i, j); }

    private void sobe(int i) {
        while (i > 0 && v.get((i - 1) / 2) > v.get(i)) {
            troca(i, (i - 1) / 2);
            i = (i - 1) / 2;
        }
    }

    private void desce(int i) {
        while (true) {
            int m = i, e = 2 * i + 1, d = 2 * i + 2;
            if (e < v.size() && v.get(e) < v.get(m)) m = e;
            if (d < v.size() && v.get(d) < v.get(m)) m = d;
            if (m == i) return;
            troca(i, m);
            i = m;
        }
    }

    public void insere(int x) { v.add(x); sobe(v.size() - 1); }

    public int extraiMinimo() {
        if (v.isEmpty()) throw new NoSuchElementException("heap vazio");
        int min = v.get(0);
        int ultimo = v.remove(v.size() - 1);
        if (!v.isEmpty()) { v.set(0, ultimo); desce(0); }
        return min;
    }

    /** Constrói o heap em O(n). */
    public static HeapMin de(int... dados) {
        HeapMin h = new HeapMin();
        for (int x : dados) h.v.add(x);
        for (int i = h.v.size() / 2 - 1; i >= 0; i--) h.desce(i);
        return h;
    }
}
`,
  python: `
class HeapMin:
    """Heap mínimo em lista. (O módulo heapq faz o mesmo; aqui é explícito.)"""

    def __init__(self, dados=None):
        self.v = list(dados or [])
        for i in range(len(self.v) // 2 - 1, -1, -1):   # constrói em O(n)
            self._desce(i)

    def insere(self, x):
        self.v.append(x)
        i = len(self.v) - 1
        while i > 0 and self.v[(i - 1) // 2] > self.v[i]:   # sobe
            pai = (i - 1) // 2
            self.v[i], self.v[pai] = self.v[pai], self.v[i]
            i = pai

    def extrai_minimo(self):
        if not self.v:
            raise IndexError("heap vazio")
        minimo = self.v[0]
        ultimo = self.v.pop()
        if self.v:
            self.v[0] = ultimo
            self._desce(0)
        return minimo

    def _desce(self, i):
        n = len(self.v)
        while True:
            m, e, d = i, 2 * i + 1, 2 * i + 2
            if e < n and self.v[e] < self.v[m]:
                m = e
            if d < n and self.v[d] < self.v[m]:
                m = d
            if m == i:
                return
            self.v[i], self.v[m] = self.v[m], self.v[i]
            i = m
`,
  typescript: `
export class HeapMin {
  private v: number[];

  /** Constrói o heap em O(n) a partir de qualquer vetor. */
  constructor(dados: number[] = []) {
    this.v = [...dados];
    for (let i = Math.floor(this.v.length / 2) - 1; i >= 0; i--) this.desce(i);
  }

  insere(x: number): void {
    this.v.push(x);
    let i = this.v.length - 1;
    while (i > 0 && this.v[(i - 1) >> 1] > this.v[i]) { // sobe
      const p = (i - 1) >> 1;
      [this.v[i], this.v[p]] = [this.v[p], this.v[i]];
      i = p;
    }
  }

  extraiMinimo(): number | undefined {
    if (!this.v.length) return undefined;
    const min = this.v[0];
    const ultimo = this.v.pop()!;
    if (this.v.length) {
      this.v[0] = ultimo;
      this.desce(0);
    }
    return min;
  }

  private desce(i: number): void {
    const n = this.v.length;
    for (;;) {
      let m = i;
      const e = 2 * i + 1, d = 2 * i + 2;
      if (e < n && this.v[e] < this.v[m]) m = e;
      if (d < n && this.v[d] < this.v[m]) m = d;
      if (m === i) return;
      [this.v[i], this.v[m]] = [this.v[m], this.v[i]];
      i = m;
    }
  }
}
`,
};
