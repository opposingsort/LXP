import heapq
import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

INF = float("inf")
OBJECTS = data["objects"]
EDGES = data["edges"]


class DirectedWeightedGraph:
    def __init__(self):
        self.vertices = []
        # adj[a][b] = вес ребра a -> b
        self.adj = {}

    def add_vertex(self, v):
        if v in self.adj:
            return False, "вершина " + v + " уже есть"
        self.vertices.append(v)
        self.adj[v] = {}
        return True, "вершина " + v + " добавлена"

    def add_edge(self, a, b, w):
        if a not in self.adj:
            return False, "нет вершины " + a
        if b not in self.adj:
            return False, "нет вершины " + b
        if a == b:
            return False, "петля " + a + " -> " + b + " запрещена"
        if type(w) != int and type(w) != float:
            return False, "вес должен быть числом"
        if w <= 0:
            return False, "вес должен быть положительным"
        if b in self.adj[a]:
            return False, "ребро " + a + " -> " + b + " уже есть"
        self.adj[a][b] = w
        return True, "ребро " + a + " -> " + b + " (" + str(w) + ") добавлено"

    def remove_edge(self, a, b):
        if not self.has_edge(a, b):
            return False, "ребра " + a + " -> " + b + " нет"
        del self.adj[a][b]
        return True, "ребро " + a + " -> " + b + " удалено"

    def remove_vertex(self, v):
        if v not in self.adj:
            return False, "вершины " + v + " нет"
        for u in self.adj:
            if v in self.adj[u]:
                del self.adj[u][v]
        del self.adj[v]
        self.vertices.remove(v)
        return True, "вершина " + v + " удалена"

    def has_edge(self, a, b):
        return a in self.adj and b in self.adj[a]

    def get_weight(self, a, b):
        if self.has_edge(a, b):
            return self.adj[a][b]
        return None

    def neighbors(self, v):
        if v not in self.adj:
            return []
        return sorted(self.adj[v].keys())

    def in_neighbors(self, v):
        res = []
        for u in self.vertices:
            if v in self.adj[u]:
                res.append(u)
        return sorted(res)

    def in_degree(self, v):
        return len(self.in_neighbors(v))

    def out_degree(self, v):
        return len(self.neighbors(v))

    def vertex_count(self):
        return len(self.vertices)

    def edge_count(self):
        cnt = 0
        for v in self.adj:
            cnt += len(self.adj[v])
        return cnt


def build_graph():
    g = DirectedWeightedGraph()
    for v in OBJECTS:
        g.add_vertex(v)
    for e in EDGES:
        g.add_edge(e[0], e[1], e[2])
    return g


# Этап 1. Свойства

def reachable(g, start, back=False):
    seen = [start]
    queue = [start]
    while len(queue) > 0:
        v = queue.pop(0)
        if back:
            nxt = g.in_neighbors(v)
        else:
            nxt = g.neighbors(v)
        for u in nxt:
            if u not in seen:
                seen.append(u)
                queue.append(u)
    return seen


# TODO: Сделай поиск цикла через три цвета
def has_cycle(g):
    color = {}
    for v in g.vertices:
        color[v] = "white"

    def dfs(v):
        color[v] = "gray"
        for u in g.neighbors(v):
            if color[u] == "gray":
                return True
            if color[u] == "white" and dfs(u):
                return True
        color[v] = "black"
        return False

    for v in g.vertices:
        if color[v] == "white" and dfs(v):
            return True
    return False


def is_weakly_connected(g):
    start = g.vertices[0]
    seen = [start]
    queue = [start]
    while len(queue) > 0:
        v = queue.pop(0)
        for u in g.neighbors(v) + g.in_neighbors(v):
            if u not in seen:
                seen.append(u)
                queue.append(u)
    return len(seen) == g.vertex_count()


def is_strongly_connected(g):
    start = g.vertices[0]
    n = g.vertex_count()
    return len(reachable(g, start)) == n and len(reachable(g, start, True)) == n


def properties(g):
    loops = False
    for v in g.vertices:
        if v in g.adj[v]:
            loops = True
    return {
        "ориентированный": True,
        "взвешенный": True,
        "есть петли": loops,
        "есть кратные рёбра": False,
        "есть циклы": has_cycle(g),
        "слабосвязный": is_weakly_connected(g),
        "сильносвязный": is_strongly_connected(g),
    }


# Этап 3. Представления

def to_edge_list(g):
    res = []
    for a in g.vertices:
        for b in g.neighbors(a):
            res.append((a, b, g.adj[a][b]))
    return res


def to_adjacency_matrix(g):
    m = []
    for a in g.vertices:
        row = []
        for b in g.vertices:
            if g.has_edge(a, b):
                row.append(1)
            else:
                row.append(0)
        m.append(row)
    return m


def to_weight_matrix(g):
    m = []
    for a in g.vertices:
        row = []
        for b in g.vertices:
            if a == b:
                row.append(0)
            elif g.has_edge(a, b):
                row.append(g.adj[a][b])
            else:
                row.append(INF)
        m.append(row)
    return m


def print_matrix(g, m):
    print("      " + "".join(v.rjust(4) for v in g.vertices))
    for i in range(len(g.vertices)):
        line = "  " + g.vertices[i].rjust(4)
        for x in m[i]:
            if x == INF:
                line += "inf".rjust(4)
            else:
                line += str(x).rjust(4)
        print(line)


# Этап 5. Маршруты

def is_valid_walk(g, way):
    if len(way) == 0:
        return False
    for i in range(len(way) - 1):
        if not g.has_edge(way[i], way[i + 1]):
            return False
    return True


def walk_weight(g, way):
    if not is_valid_walk(g, way):
        return None
    total = 0
    for i in range(len(way) - 1):
        total += g.get_weight(way[i], way[i + 1])
    return total


def is_simple_path(way):
    return len(set(way)) == len(way)


def is_cycle(g, way):
    if len(way) < 3:
        return False
    if way[0] != way[-1]:
        return False
    return is_valid_walk(g, way) and is_simple_path(way[:-1])


# Кратчайшие пути

def dijkstra(g, start):
    dist = {}
    prev = {}
    for v in g.vertices:
        dist[v] = INF
        prev[v] = None
    dist[start] = 0
    heap = [(0, start)]
    while len(heap) > 0:
        d, v = heapq.heappop(heap)
        if d > dist[v]:
            continue
        for u in g.neighbors(v):
            nd = d + g.get_weight(v, u)
            if nd < dist[u]:
                dist[u] = nd
                prev[u] = v
                heapq.heappush(heap, (nd, u))
    return dist, prev


def get_path(prev, v):
    way = []
    while v is not None:
        way.append(v)
        v = prev[v]
    way.reverse()
    return way


def floyd_warshall(g):
    n = g.vertex_count()
    dist = to_weight_matrix(g)
    nxt = []
    for i in range(n):
        row = []
        for j in range(n):
            if dist[i][j] != INF:
                row.append(j)
            else:
                row.append(None)
        nxt.append(row)
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] = dist[i][k] + dist[k][j]
                    nxt[i][j] = nxt[i][k]
    return dist, nxt


def fw_route(g, nxt, a, b):
    i = g.vertices.index(a)
    j = g.vertices.index(b)
    if nxt[i][j] is None:
        return None
    way = [a]
    while i != j:
        i = nxt[i][j]
        way.append(g.vertices[i])
    return way


def yes_no(x):
    if x:
        return "да"
    return "нет"


if __name__ == "__main__":
    g = build_graph()
    print("|V| =", g.vertex_count(), "|E| =", g.edge_count())

    print()
    print("Этап 1. Свойства")
    props = properties(g)
    for name in props:
        print(" ", name + ":", yes_no(props[name]))
    print("  B -> D и D -> B это два разных ребра, не кратные")

    print()
    print("Этап 2. Проверка операций")
    print("  еще раз A -> B:", g.add_edge("A", "B", 3)[1])
    print("  петля A -> A:", g.add_edge("A", "A", 1)[1])
    print("  из X:", g.add_edge("X", "A", 1)[1])
    print("  отрицательный вес:", g.add_edge("G", "A", -1)[1])
    print("  удалить A -> E:", g.remove_edge("A", "E")[1], ", ребер:", g.edge_count())
    print("  вернуть A -> E:", g.add_edge("A", "E", 15)[1], ", ребер:", g.edge_count())

    print()
    print("Этап 3. Представления")
    print("  список ребер:", to_edge_list(g))
    print("  список смежности:")
    for v in g.vertices:
        parts = []
        for u in g.neighbors(v):
            parts.append(u + "(" + str(g.adj[v][u]) + ")")
        print("   ", v + ":", ", ".join(parts))
    print("  матрица смежности:")
    print_matrix(g, to_adjacency_matrix(g))
    print("  матрица весов D(0):")
    print_matrix(g, to_weight_matrix(g))

    print()
    print("Этап 4. Степени")
    out_sum = 0
    in_sum = 0
    sources = []
    sinks = []
    for v in g.vertices:
        print("  ", v, "исх:", g.out_degree(v), "вх:", g.in_degree(v),
              "куда:", g.neighbors(v), "откуда:", g.in_neighbors(v))
        out_sum += g.out_degree(v)
        in_sum += g.in_degree(v)
        if g.in_degree(v) == 0:
            sources.append(v)
        if g.out_degree(v) == 0:
            sinks.append(v)
    print("  сумма исходящих:", out_sum, "сумма входящих:", in_sum)
    print("  источники:", sources, "стоки:", sinks)

    print()
    print("Этап 5. Маршруты, пути, циклы")
    for way in [list("ABCDEF"), list("BCDB"), list("ADE"), list("ABCB")]:
        text = " -> ".join(way)
        if is_valid_walk(g, way):
            print(" ", text, ": маршрут да, простой путь", yes_no(is_simple_path(way)),
                  ", цикл", yes_no(is_cycle(g, way)), ", ребер", len(way) - 1, ", вес", walk_weight(g, way))
        else:
            for i in range(len(way) - 1):
                if not g.has_edge(way[i], way[i + 1]):
                    print(" ", text, ": не маршрут, нет ребра", way[i], "->", way[i + 1])
                    break

    print()
    print("Дополнительно: кратчайшие пути")
    dist, prev = dijkstra(g, "A")
    print("  Дейкстра из A:")
    for v in g.vertices:
        if dist[v] == INF:
            print("   ", v, ": недостижима")
        else:
            print("   ", v, ":", dist[v], get_path(prev, v))
    m, nxt = floyd_warshall(g)
    print("  Флойд-Уоршелл:")
    print_matrix(g, m)
    for a, b in [("A", "F"), ("G", "E"), ("E", "A")]:
        way = fw_route(g, nxt, a, b)
        if way is None:
            print("   ", a, "->", b, ": пути нет")
        else:
            print("   ", a, "->", b, ":", " -> ".join(way))
