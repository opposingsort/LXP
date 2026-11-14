import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

EDGES = []
for e in data["edges"]:
    EDGES.append((e[0], e[1], e[2]))


# система непересекающихся множеств
class DSU:
    def __init__(self, vertices):
        self.parent = {}
        self.rank = {}
        for v in vertices:
            self.parent[v] = v
            self.rank[v] = 0
        self.count = len(vertices)

    def find(self, v):
        if self.parent[v] != v:
            self.parent[v] = self.find(self.parent[v])
        return self.parent[v]

    # TODO: Сделай union по рангу
    def union(self, a, b):
        ra = self.find(a)
        rb = self.find(b)
        if ra == rb:
            return False
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1
        self.count -= 1
        return True


def get_weight(e):
    return e[2]


def kruskal(edges):
    vertices = []
    for e in edges:
        if e[0] not in vertices:
            vertices.append(e[0])
        if e[1] not in vertices:
            vertices.append(e[1])

    dsu = DSU(vertices)
    tree = []
    total = 0
    log = []
    for e in sorted(edges, key=get_weight):
        name = e[0] + e[1] + "=" + str(e[2])
        if dsu.union(e[0], e[1]):
            tree.append(e)
            total += e[2]
            log.append(name + " берем")
        else:
            log.append(name + " пропускаем, будет цикл")
    connected = dsu.count == 1
    return tree, total, connected, log


if __name__ == "__main__":
    tree, total, connected, log = kruskal(EDGES)
    for line in log:
        print(line)
    print("остов:", tree)
    print("вес:", total, "связный:", connected)

    print()
    tree, total, connected, log = kruskal(EDGES + [("F", "G", 3)])
    print("с отдельной F-G: ребер", len(tree), "связный:", connected, "(получился лес)")
