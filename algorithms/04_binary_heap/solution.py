import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)


class BinaryHeap:
    def __init__(self, items=None):
        self.data = []
        if items:
            for x in items:
                self.push(x)

    def __len__(self):
        return len(self.data)

    def peek(self):
        if len(self.data) == 0:
            raise IndexError("куча пустая")
        return self.data[0]

    def push(self, x):
        self.data.append(x)
        self.sift_up(len(self.data) - 1)

    def pop(self):
        if len(self.data) == 0:
            raise IndexError("куча пустая")
        top = self.data[0]
        last = self.data.pop()
        if len(self.data) > 0:
            self.data[0] = last
            self.sift_down(0)
        return top

    def sift_up(self, i):
        while i > 0:
            p = (i - 1) // 2
            if self.data[p] <= self.data[i]:
                break
            self.data[p], self.data[i] = self.data[i], self.data[p]
            i = p

    def sift_down(self, i):
        n = len(self.data)
        while True:
            l = 2 * i + 1
            r = 2 * i + 2
            small = i
            if l < n and self.data[l] < self.data[small]:
                small = l
            if r < n and self.data[r] < self.data[small]:
                small = r
            if small == i:
                break
            self.data[i], self.data[small] = self.data[small], self.data[i]
            i = small

    def is_heap(self):
        for i in range(1, len(self.data)):
            if self.data[(i - 1) // 2] > self.data[i]:
                return False
        return True


if __name__ == "__main__":
    heap = BinaryHeap()
    for x in data["items"]:
        heap.push(x)
        print("push", x, "->", heap.data)
    print("min:", heap.peek())
    print("куча правильная?", heap.is_heap())

    res = []
    while len(heap) > 0:
        res.append(heap.pop())
    print("очереди:", res)
