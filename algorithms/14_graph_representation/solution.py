import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

VERTICES = data["vertices"]
EDGES = data["edges"]


class AdjacencyListGraph:
    def __init__(self):
        self.adj = {}

    def add_vertex(self, v):
        if v in self.adj:
            return False
        self.adj[v] = []
        return True

    def add_edge(self, u, v):
        self.add_vertex(u)
        self.add_vertex(v)
        if self.has_edge(u, v):
            return False
        self.adj[u].append(v)
        self.adj[v].append(u)
        return True

    def has_edge(self, u, v):
        if u not in self.adj:
            return False
        return v in self.adj[u]

    def neighbors(self, v):
        if v not in self.adj:
            return []
        return self.adj[v].copy()

    def stored_elements(self):
        cnt = 0
        for v in self.adj:
            cnt += len(self.adj[v])
        return cnt

    def show(self):
        for v in self.adj:
            print(" ", v, ":", self.adj[v])


class AdjacencyMatrixGraph:
    def __init__(self):
        self.vertices = []
        self.matrix = []

    def add_vertex(self, v):
        if v in self.vertices:
            return False
        self.vertices.append(v)
        for row in self.matrix:
            row.append(0)
        self.matrix.append([0] * len(self.vertices))
        return True

    def add_edge(self, u, v):
        self.add_vertex(u)
        self.add_vertex(v)
        if self.has_edge(u, v):
            return False
        i = self.vertices.index(u)
        j = self.vertices.index(v)
        self.matrix[i][j] = 1
        self.matrix[j][i] = 1
        return True

    def has_edge(self, u, v):
        if u not in self.vertices or v not in self.vertices:
            return False
        i = self.vertices.index(u)
        j = self.vertices.index(v)
        return self.matrix[i][j] == 1

    def neighbors(self, v):
        if v not in self.vertices:
            return []
        i = self.vertices.index(v)
        res = []
        for j in range(len(self.vertices)):
            if self.matrix[i][j] == 1:
                res.append(self.vertices[j])
        return res

    def stored_elements(self):
        return len(self.vertices) * len(self.vertices)

    def show(self):
        print("    " + "  ".join(self.vertices))
        for i in range(len(self.vertices)):
            row = []
            for x in self.matrix[i]:
                row.append(str(x))
            print("  " + self.vertices[i] + " " + "  ".join(row))


def build(cls):
    g = cls()
    for v in VERTICES:
        g.add_vertex(v)
    for e in EDGES:
        g.add_edge(e[0], e[1])
    return g


if __name__ == "__main__":
    a = build(AdjacencyListGraph)
    b = build(AdjacencyMatrixGraph)

    print("Список смежности:")
    a.show()
    print("Матрица смежности:")
    b.show()

    print("список: B-D", a.has_edge("B", "D"), "D-E", a.has_edge("D", "E"), "соседи C", a.neighbors("C"))
    print("матрица: B-D", b.has_edge("B", "D"), "D-E", b.has_edge("D", "E"), "соседи C", b.neighbors("C"))

    print()
    print("Память:")
    print("  список:", a.stored_elements(), "элементов (2|E|) +", len(VERTICES), "вершин")
    print("  матрица:", b.stored_elements(), "ячеек (|V|^2)")
    for n, m in [(100, 300), (1000, 3000), (1000, 400000)]:
        print("  V =", n, "E =", m, ": список", 2 * m + n, "матрица", n * n)
