import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

INF = float("inf")
VERTICES = data["vertices"]
EDGES = data["edges"]


def floyd_warshall(vertices, edges):
    n = len(vertices)
    dist = []
    nxt = []
    for i in range(n):
        dist.append([INF] * n)
        nxt.append([None] * n)
        dist[i][i] = 0
        nxt[i][i] = i

    for e in edges:
        i = vertices.index(e[0])
        j = vertices.index(e[1])
        if e[2] < dist[i][j]:
            dist[i][j] = e[2]
            nxt[i][j] = j

    for k in range(n):
        for i in range(n):
            for j in range(n):
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] = dist[i][k] + dist[k][j]
                    nxt[i][j] = nxt[i][k]

    # если на диагонали минус - вершина в отрицательном цикле
    negative = []
    for i in range(n):
        if dist[i][i] < 0:
            negative.append(vertices[i])
    return dist, nxt, negative


def route(vertices, nxt, dist, a, b):
    i = vertices.index(a)
    j = vertices.index(b)
    if dist[i][j] == INF:
        return None
    way = [a]
    while i != j:
        i = nxt[i][j]
        way.append(vertices[i])
    return way


def print_matrix(vertices, dist):
    print("     " + "".join(v.rjust(5) for v in vertices))
    for i in range(len(vertices)):
        line = vertices[i].rjust(5)
        for x in dist[i]:
            if x == INF:
                line += "inf".rjust(5)
            else:
                line += str(x).rjust(5)
        print(line)


if __name__ == "__main__":
    dist, nxt, negative = floyd_warshall(VERTICES, EDGES)
    print("матрица расстояний:")
    print_matrix(VERTICES, dist)

    for a, b in [("A", "E"), ("B", "D"), ("E", "A")]:
        way = route(VERTICES, nxt, dist, a, b)
        if way is None:
            print(a, "->", b, ": пути нет")
        else:
            print(a, "->", b, ":", way, "вес", dist[VERTICES.index(a)][VERTICES.index(b)])
    print("отрицательный цикл:", negative)

    print()
    print("добавили E -> B = -7")
    dist, nxt, negative = floyd_warshall(VERTICES, EDGES + [["E", "B", -7]])
    diag = []
    for i in range(len(VERTICES)):
        diag.append(dist[i][i])
    print("диагональ:", diag)
    print("в отрицательном цикле:", negative)
