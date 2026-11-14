import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

INF = float("inf")


# Размен: best[s] - минимум банкнот на сумму s
def min_banknotes(nominals, amount):
    best = [INF] * (amount + 1)
    best[0] = 0
    last = [None] * (amount + 1)
    for s in range(1, amount + 1):
        for b in nominals:
            if b <= s and best[s - b] + 1 < best[s]:
                best[s] = best[s - b] + 1
                last[s] = b
    if best[amount] == INF:
        return None, []
    used = []
    s = amount
    while s > 0:
        used.append(last[s])
        s -= last[s]
    used.sort(reverse=True)
    return best[amount], used


# для сравнения - жадный, берем самую крупную пока можно
def greedy(nominals, amount):
    used = []
    for b in sorted(nominals, reverse=True):
        while amount >= b:
            amount -= b
            used.append(b)
    if amount != 0:
        return None
    return used


# Покрытие доски фигурами 1x2 и 1x3
# TODO: Сделай мемоизацию, на 5x6 очень долго
def count_tilings(rows, cols):
    board = [0] * (rows * cols)
    memo = {}
    return fill(board, rows, cols, memo)


def can_put(board, cells):
    for c in cells:
        if board[c] == 1:
            return False
    return True


def fill(board, rows, cols, memo):
    key = tuple(board)
    if key in memo:
        return memo[key]

    # первая свободная клетка
    first = -1
    for i in range(len(board)):
        if board[i] == 0:
            first = i
            break
    if first == -1:
        return 1

    r = first // cols
    c = first % cols
    total = 0
    for length in [2, 3]:
        # горизонтально
        if c + length <= cols:
            cells = []
            for k in range(length):
                cells.append(first + k)
            if can_put(board, cells):
                for x in cells:
                    board[x] = 1
                total += fill(board, rows, cols, memo)
                for x in cells:
                    board[x] = 0
        # вертикально
        if r + length <= rows:
            cells = []
            for k in range(length):
                cells.append(first + k * cols)
            if can_put(board, cells):
                for x in cells:
                    board[x] = 1
                total += fill(board, rows, cols, memo)
                for x in cells:
                    board[x] = 0

    memo[key] = total
    return total


if __name__ == "__main__":
    print("Размен")
    for item in data["change"]:
        nominals = item[0]
        amount = item[1]
        cnt, used = min_banknotes(nominals, amount)
        print("  номиналы", nominals, "сумма", amount)
        if cnt is None:
            print("    дп: выдать нельзя")
        else:
            print("    дп:", used, "(" + str(cnt) + " шт)")
        g = greedy(nominals, amount)
        if g is None:
            print("    жадный: не нашел")
        else:
            print("    жадный:", g)

    print()
    print("Покрытие фигурами 1x2 и 1x3")
    for b in data["boards"]:
        print("  " + str(b[0]) + "x" + str(b[1]) + ", способов:", count_tilings(b[0], b[1]))
