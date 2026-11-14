import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)


class TreeNode:
    def __init__(self, value, left=None, right=None):
        self.value = value
        self.left = left
        self.right = right


def heapify(arr, n, i):
    big = i
    l = 2 * i + 1
    r = 2 * i + 2
    if l < n and arr[l] > arr[big]:
        big = l
    if r < n and arr[r] > arr[big]:
        big = r
    if big != i:
        arr[i], arr[big] = arr[big], arr[i]
        heapify(arr, n, big)


def build_max_heap(arr):
    for i in range(len(arr) // 2 - 1, -1, -1):
        heapify(arr, len(arr), i)
    return arr


def is_max_heap(arr):
    for i in range(1, len(arr)):
        if arr[(i - 1) // 2] < arr[i]:
            return False
    return True


# для дерева из узлов то же самое, только идем по ссылкам
def sift_down_tree(node):
    big = node
    if node.left is not None and node.left.value > big.value:
        big = node.left
    if node.right is not None and node.right.value > big.value:
        big = node.right
    if big != node:
        node.value, big.value = big.value, node.value
        sift_down_tree(big)


# TODO: Сделай heapify снизу вверх (сначала дети)
def heapify_tree(node):
    if node is None:
        return None
    heapify_tree(node.left)
    heapify_tree(node.right)
    sift_down_tree(node)
    return node


def is_max_heap_tree(node):
    if node is None:
        return True
    if node.left is not None and node.left.value > node.value:
        return False
    if node.right is not None and node.right.value > node.value:
        return False
    return is_max_heap_tree(node.left) and is_max_heap_tree(node.right)


def print_tree(node, level=0):
    if node is None:
        return
    print("    " * level + str(node.value))
    print_tree(node.left, level + 1)
    print_tree(node.right, level + 1)


def sample_tree():
    n4 = TreeNode(4, None, TreeNode(12))
    n1 = TreeNode(1, TreeNode(9), n4)
    n2 = TreeNode(2, TreeNode(15))
    n7 = TreeNode(7, None, n2)
    return TreeNode(3, n1, n7)


if __name__ == "__main__":
    arr = list(data["array"])
    print("массив:", arr)
    build_max_heap(arr)
    print("max-куча:", arr)
    print("проверка:", is_max_heap(arr))

    tree = sample_tree()
    print("дерево до:")
    print_tree(tree)
    heapify_tree(tree)
    print("дерево после heapify:")
    print_tree(tree)
    print("проверка:", is_max_heap_tree(tree))
