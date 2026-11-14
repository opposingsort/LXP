import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)


class Node:
    def __init__(self, key, value=None):
        self.key = key
        self.value = value
        self.left = None
        self.right = None
        self.parent = None

    def is_leaf(self):
        if self.left is None and self.right is None:
            return True
        return False

    def children(self):
        res = []
        if self.left is not None:
            res.append(self.left)
        if self.right is not None:
            res.append(self.right)
        return res


def insert(root, key, value=None):
    if root is None:
        return Node(key, value)

    cur = root
    while True:
        if key == cur.key:
            cur.value = value
            return root
        if key < cur.key:
            if cur.left is None:
                cur.left = Node(key, value)
                cur.left.parent = cur
                return root
            cur = cur.left
        else:
            if cur.right is None:
                cur.right = Node(key, value)
                cur.right.parent = cur
                return root
            cur = cur.right


def print_tree(node, level=0, side=""):
    if node is None:
        return
    print("    " * level + side + str(node.key))
    print_tree(node.left, level + 1, "L: ")
    print_tree(node.right, level + 1, "R: ")


root = None
for k in data["keys"]:
    root = insert(root, k)

if __name__ == "__main__":
    print_tree(root)

    n = root.left.right
    kids = []
    for c in n.children():
        kids.append(c.key)
    print("узел", n.key)
    print("родитель:", n.parent.key)
    print("дети:", kids)
    print("лист?", n.is_leaf())
    print("узел 4 лист?", n.left.is_leaf())
