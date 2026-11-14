import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)


# в списке храню пары [приоритет, значение], сверху максимальный приоритет
class PriorityQueue:
    def __init__(self):
        self.items = []

    def __len__(self):
        return len(self.items)

    def swap(self, i, j):
        tmp = self.items[i]
        self.items[i] = self.items[j]
        self.items[j] = tmp

    def sift_up(self, i):
        while i > 0:
            p = (i - 1) // 2
            if self.items[p][0] >= self.items[i][0]:
                break
            self.swap(i, p)
            i = p

    def sift_down(self, i):
        n = len(self.items)
        while True:
            l = 2 * i + 1
            r = 2 * i + 2
            big = i
            if l < n and self.items[l][0] > self.items[big][0]:
                big = l
            if r < n and self.items[r][0] > self.items[big][0]:
                big = r
            if big == i:
                break
            self.swap(i, big)
            i = big

    def insert(self, value, priority):
        self.items.append([priority, value])
        self.sift_up(len(self.items) - 1)

    def peak(self):
        if len(self.items) == 0:
            raise IndexError("очередь пустая")
        return (self.items[0][1], self.items[0][0])

    def extract(self):
        if len(self.items) == 0:
            raise IndexError("очередь пустая")
        top = self.items[0]
        self.swap(0, len(self.items) - 1)
        self.items.pop()
        self.sift_down(0)
        return (top[1], top[0])

    # TODO: Сделай sift_down, если приоритет уменьшили
    def change_key(self, value, priority):
        for i in range(len(self.items)):
            if self.items[i][1] == value:
                old = self.items[i][0]
                self.items[i][0] = priority
                if priority > old:
                    self.sift_up(i)
                else:
                    self.sift_down(i)
                return True
        return False


def sift_down(arr, n, i):
    while True:
        l = 2 * i + 1
        r = 2 * i + 2
        big = i
        if l < n and arr[l] > arr[big]:
            big = l
        if r < n and arr[r] > arr[big]:
            big = r
        if big == i:
            break
        arr[i], arr[big] = arr[big], arr[i]
        i = big


def heapsort(arr):
    n = len(arr)
    for i in range(n // 2 - 1, -1, -1):
        sift_down(arr, n, i)
    for end in range(n - 1, 0, -1):
        arr[0], arr[end] = arr[end], arr[0]
        sift_down(arr, end, 0)
    return arr


if __name__ == "__main__":
    q = PriorityQueue()
    for t in data["tasks"]:
        q.insert(t[0], t[1])
    print("peak:", q.peak())

    q.change_key("почта", 10)
    print("почта теперь 10, peak:", q.peak())
    q.change_key("сервер упал", 1)

    print("достаем все:")
    while len(q) > 0:
        print("  ", q.extract())

    arr = data["array"]
    print("heapsort:", arr, "->", heapsort(arr.copy()))
