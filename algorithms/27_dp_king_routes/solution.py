import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)


def king_routes(n, m, diagonal=False, forbidden=None):
    if forbidden is None:
        forbidden = []
    blocked = []
    for cell in forbidden:
        blocked.append((cell[0], cell[1]))

    w = []
    for i in range(n):
        w.append([0] * m)

    for a in range(n):
        for b in range(m):
            if (a, b) in blocked:
                continue
            if a == 0 and b == 0:
                w[a][b] = 1
                continue
            if b > 0:
                w[a][b] += w[a][b - 1]
            if a > 0:
                w[a][b] += w[a - 1][b]
            if diagonal and a > 0 and b > 0:
                w[a][b] += w[a - 1][b - 1]
    return w[n - 1][m - 1], w


def show(w, blocked=None):
    if blocked is None:
        blocked = []
    for a in range(len(w)):
        line = ""
        for b in range(len(w[a])):
            if [a, b] in blocked:
                line += "X".rjust(6)
            else:
                line += str(w[a][b]).rjust(6)
        print(line)


if __name__ == "__main__":
    n = data["board"][0]
    m = data["board"][1]

    cnt, w = king_routes(n, m)
    print("1) вниз и вправо, доска", n, "x", m, ":", cnt)
    show(w)

    print()
    cnt, w = king_routes(n, m, diagonal=True)
    print("2) еще и по диагонали:", cnt)
    show(w)

    print()
    cnt, w = king_routes(n, m, forbidden=data["forbidden"])
    print("3) вниз и вправо, X - нельзя:", cnt)
    show(w, data["forbidden"])
