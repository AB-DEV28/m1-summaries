'use strict';
/* Python listings; each one was run and tested before publishing */
const CODE = {
  avl: String.raw`class Node:
    def __init__(self, key):
        self.key, self.left, self.right, self.height = key, None, None, 0

def get_height(n):  return -1 if n is None else n.height
def update_height(n): n.height = 1 + max(get_height(n.left), get_height(n.right))
def get_balance(n): return 0 if n is None else get_height(n.left) - get_height(n.right)

def rotate_right(z):
    y = z.left
    z.left, y.right = y.right, z      # y's right subtree moves under z
    update_height(z); update_height(y)
    return y

def rotate_left(z):
    y = z.right
    z.right, y.left = y.left, z
    update_height(z); update_height(y)
    return y

def rebalance(n):
    update_height(n)
    b = get_balance(n)
    if b > 1:                                 # left heavy
        if get_balance(n.left) < 0:           # LR
            n.left = rotate_left(n.left)
        return rotate_right(n)                # LL
    if b < -1:                                # right heavy
        if get_balance(n.right) > 0:          # RL
            n.right = rotate_right(n.right)
        return rotate_left(n)                 # RR
    return n

def insert(n, key):
    if n is None: return Node(key)
    if key < n.key:   n.left  = insert(n.left, key)
    elif key > n.key: n.right = insert(n.right, key)
    return rebalance(n)

def delete_avl(n, key):
    if n is None: return None
    if key < n.key:   n.left  = delete_avl(n.left, key)
    elif key > n.key: n.right = delete_avl(n.right, key)
    elif n.left is None:  return n.right
    elif n.right is None: return n.left
    else:                                     # two children: inorder successor
        s = n.right
        while s.left: s = s.left
        n.key = s.key
        n.right = delete_avl(n.right, s.key)
    return rebalance(n)

def is_avl(n, lo=float("-inf"), hi=float("inf")):
    if n is None: return True
    return (lo < n.key < hi and abs(get_balance(n)) <= 1
            and n.height == 1 + max(get_height(n.left), get_height(n.right))
            and is_avl(n.left, lo, n.key) and is_avl(n.right, n.key, hi))`,
  rb: String.raw`RED, BLACK = "R", "B"

class Node:
    def __init__(self, key, color=RED, nil=None):
        self.key, self.color = key, color
        self.left = self.right = self.parent = nil

class RBTree:
    def __init__(self):
        self.nil = Node(None, BLACK)          # one black sentinel for every NIL
        self.root = self.nil

    def rotate_left(self, x):
        y = x.right
        x.right = y.left
        if y.left is not self.nil: y.left.parent = x
        self._replace(x, y)
        y.left, x.parent = x, y

    def rotate_right(self, x):
        y = x.left
        x.left = y.right
        if y.right is not self.nil: y.right.parent = x
        self._replace(x, y)
        y.right, x.parent = x, y

    def _replace(self, x, y):                 # y takes x's place under x's parent
        y.parent = x.parent
        if x.parent is self.nil:       self.root = y
        elif x is x.parent.left:       x.parent.left = y
        else:                          x.parent.right = y

    def insert(self, key):
        p, n = self.nil, self.root
        while n is not self.nil:
            p, n = n, (n.left if key < n.key else n.right)
        z = Node(key, RED, self.nil)
        z.parent = p
        if p is self.nil:   self.root = z
        elif key < p.key:   p.left = z
        else:               p.right = z
        self.fix_insert(z)

    def fix_insert(self, x):
        while x.parent.color == RED:
            p, g = x.parent, x.parent.parent
            left = p is g.left
            uncle = g.right if left else g.left
            if uncle.color == RED:            # red uncle: recolor, go up
                p.color = uncle.color = BLACK
                g.color = RED
                x = g
            else:
                if x is (p.right if left else p.left):        # zig-zag
                    x = p
                    self.rotate_left(x) if left else self.rotate_right(x)
                x.parent.color, g.color = BLACK, RED          # straight
                self.rotate_right(g) if left else self.rotate_left(g)
        self.root.color = BLACK

    def is_red_black(self):
        def bh(n):                            # black height, or None if broken
            if n is self.nil: return 0
            if n.color == RED and RED in (n.left.color, n.right.color): return None
            a, b = bh(n.left), bh(n.right)
            if a is None or a != b: return None
            return a + (n.color == BLACK)
        return self.root.color == BLACK and bh(self.root) is not None`,
  hash: String.raw`def insert_all(keys, M, step):
    """Open addressing. step(k, i) is the jump at probe i."""
    table, probes = [None] * M, 0
    for k in keys:
        for i in range(M):
            j = (k + step(k, i)) % M
            probes += 1
            if table[j] is None:
                table[j] = k
                break
        else:
            print("cannot insert", k, "-> rehash")
    return table, probes

linear    = lambda k, i: i
quadratic = lambda k, i: i * i
double    = lambda k, i: i * (7 - k % 7)

keys = [4371, 1323, 6173, 4199, 4344, 9679, 1989]
for f in (linear, quadratic, double):
    print(insert_all(keys, 10, f))`,
  strings: String.raw`def build_lps(p):
    lps, j = [0] * len(p), 0
    for i in range(1, len(p)):
        while j > 0 and p[i] != p[j]:
            j = lps[j - 1]
        if p[i] == p[j]:
            j += 1
        lps[i] = j
    return lps

def kmp_search(t, p):
    """All matches (overlapping too) and the number of comparisons."""
    lps, hits, comps, i, j = build_lps(p), [], 0, 0, 0
    while i < len(t):
        comps += 1
        if t[i] == p[j]:
            i += 1; j += 1
            if j == len(p):
                hits.append(i - j)
                j = lps[j - 1]
        elif j > 0:
            j = lps[j - 1]        # i never moves back
        else:
            i += 1
    return hits, comps

def boyer_moore(t, p):
    """Bad-character rule only."""
    last = {c: i for i, c in enumerate(p)}
    hits, comps, s, m = [], 0, 0, len(p)
    while s <= len(t) - m:
        j = m - 1
        while j >= 0:
            comps += 1
            if t[s + j] != p[j]: break
            j -= 1
        if j < 0:
            hits.append(s); s += 1
        else:
            s += max(1, j - last.get(t[s + j], -1))
    return hits, comps`,
  huffman: String.raw`import heapq
from collections import Counter
from itertools import count

def huffman_tree(text):
    order = count()                                   # breaks ties between equal weights
    heap = [(w, next(order), ch) for ch, w in Counter(text).items()]
    heapq.heapify(heap)
    while len(heap) > 1:
        w1, _, a = heapq.heappop(heap)                # two smallest
        w2, _, b = heapq.heappop(heap)
        heapq.heappush(heap, (w1 + w2, next(order), (a, b)))
    return heap[0][2]

def generate_codes(node, code="", codes=None):
    codes = {} if codes is None else codes
    if isinstance(node, str):
        codes[node] = code or "0"                     # message with one distinct symbol
    else:
        generate_codes(node[0], code + "0", codes)
        generate_codes(node[1], code + "1", codes)
    return codes

def encode(text, codes): return "".join(codes[c] for c in text)

def decode(root, bits):
    if isinstance(root, str): return root * len(bits)
    out, n = [], root
    for b in bits:
        n = n[int(b)]
        if isinstance(n, str):
            out.append(n); n = root
    return "".join(out)`,
  knapsack: String.raw`def knapsack(wt, val, W):
    n = len(wt)
    K = [[0] * (W + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for w in range(W + 1):
            K[i][w] = K[i-1][w]                       # exclude item i
            if wt[i-1] <= w:                          # include it if it fits
                K[i][w] = max(K[i][w], val[i-1] + K[i-1][w - wt[i-1]])
    items, w = [], W                                  # walk back: which items?
    for i in range(n, 0, -1):
        if K[i][w] != K[i-1][w]:
            items.append(i)
            w -= wt[i-1]
    return K[n][W], items[::-1]

print(knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7))        # (9, [2, 3])`,
  coins: String.raw`def coin_change(coins, amount):
    INF = amount + 1                                  # impossible value
    dp, used = [0] + [INF] * amount, [0] * (amount + 1)
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a], used[a] = dp[a - c] + 1, c
    if dp[amount] == INF: return -1, []
    picked = []
    while amount:
        picked.append(used[amount])
        amount -= used[amount]
    return dp[-1], picked

print(coin_change([1, 2, 5], 11))                     # (3, [1, 5, 5])
print(coin_change([1, 3, 4], 6))                      # (2, [3, 3]), greedy gives 3`,
  dijkstra: String.raw`import heapq

def dijkstra(graph, s):                               # needs lengths >= 0
    dist, prev, heap = {v: float("inf") for v in graph}, {}, [(0, s)]
    dist[s] = 0
    while heap:
        d, u = heapq.heappop(heap)                    # greedy: closest vertex first
        if d > dist[u]: continue                      # old entry
        for v, w in graph[u].items():
            if d + w < dist[v]:
                dist[v], prev[v] = d + w, u
                heapq.heappush(heap, (dist[v], v))
    return dist, prev

def bellman_ford(graph, s):                           # dynamic programming
    dist = {v: float("inf") for v in graph}
    dist[s] = 0
    for _ in range(len(graph) - 1):                   # paths with one more edge
        for u in graph:
            for v, w in graph[u].items():
                dist[v] = min(dist[v], dist[u] + w)
    return dist

G = {"s": {"a": 4, "b": 2}, "a": {"c": 5}, "b": {"a": 1, "c": 8, "d": 10},
     "c": {"d": 2, "t": 6}, "d": {"t": 3}, "t": {}}
print(dijkstra(G, "s")[0])        # {'s': 0, 'a': 3, 'b': 2, 'c': 8, 'd': 10, 't': 13}`
};
