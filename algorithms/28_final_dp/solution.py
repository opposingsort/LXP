import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

FIELD = data["field"]


# Задача 1
def binary_without_11(n):
    if n < 1:
        return 0
    a = 1
    b = 2
    for i in range(n - 1):
        c = a + b
        a = b
        b = c
    return b


# Задача 2
def grid_paths(n, m):
    dp = []
    for i in range(n):
        dp.append([1] * m)
    for i in range(1, n):
        for j in range(1, m):
            dp[i][j] = dp[i - 1][j] + dp[i][j - 1]
    return dp[n - 1][m - 1]


# Задача 3
def min_weight_path(field):
    n = len(field)
    m = len(field[0])
    inf = float("inf")
    cost = []
    came = []
    for i in range(n):
        cost.append([inf] * m)
        came.append([None] * m)
    cost[0][0] = field[0][0]

    for i in range(n):
        for j in range(m):
            if i == 0 and j == 0:
                continue
            # откуда можно прийти: слева, сверху, по диагонали
            for pi, pj in [(i, j - 1), (i - 1, j), (i - 1, j - 1)]:
                if pi < 0 or pj < 0:
                    continue
                if cost[pi][pj] + field[i][j] < cost[i][j]:
                    cost[i][j] = cost[pi][pj] + field[i][j]
                    came[i][j] = (pi, pj)

    way = []
    cell = (n - 1, m - 1)
    while cell is not None:
        way.append(cell)
        cell = came[cell[0]][cell[1]]
    way.reverse()
    return cost[n - 1][m - 1], way


# Задача 4
# TODO: Сделай восстановление самой подпоследовательности
def longest_increasing_subsequence(a):
    if len(a) == 0:
        return []
    length = [1] * len(a)
    prev = [-1] * len(a)
    for i in range(len(a)):
        for j in range(i):
            if a[j] < a[i] and length[j] + 1 > length[i]:
                length[i] = length[j] + 1
                prev[i] = j

    best = 0
    for i in range(len(a)):
        if length[i] > length[best]:
            best = i

    res = []
    i = best
    while i != -1:
        res.append(a[i])
        i = prev[i]
    res.reverse()
    return res


# Задача 5
def longest_palindrome_subsequence(s):
    n = len(s)
    if n == 0:
        return 0, ""
    dp = []
    for i in range(n):
        dp.append([0] * n)

    for i in range(n - 1, -1, -1):
        dp[i][i] = 1
        for j in range(i + 1, n):
            if s[i] == s[j]:
                dp[i][j] = dp[i + 1][j - 1] + 2
            else:
                dp[i][j] = max(dp[i + 1][j], dp[i][j - 1])

    # собираем сам палиндром с двух концов
    left = ""
    right = ""
    i = 0
    j = n - 1
    while i <= j:
        if i == j:
            left += s[i]
            break
        if s[i] == s[j]:
            left += s[i]
            right = s[j] + right
            i += 1
            j -= 1
        elif dp[i + 1][j] >= dp[i][j - 1]:
            i += 1
        else:
            j -= 1
    return dp[0][n - 1], left + right


if __name__ == "__main__":
    print("Задача 1. Без двух единиц подряд")
    for n in [1, 2, 3, 4, 5, 10, 64]:
        print("  n =", n, ":", binary_without_11(n))

    print("Задача 2. Пути по полю вправо и вниз")
    for n, m in [(2, 2), (3, 3), (3, 7), (8, 8)]:
        print("  " + str(n) + "x" + str(m) + ":", grid_paths(n, m))

    print("Задача 3. Путь минимального веса")
    for row in FIELD:
        print("  ", row)
    cost, way = min_weight_path(FIELD)
    print("  вес:", cost)
    print("  путь:", way)

    print("Задача 4. Возрастающая подпоследовательность")
    seq = data["sequence"]
    lis = longest_increasing_subsequence(seq)
    print("  ", seq, "->", lis, "длина", len(lis))

    print("Задача 5. Палиндром")
    for s in data["strings"]:
        ln, p = longest_palindrome_subsequence(s)
        print("  ", s, ": длина", ln, "например", p)
