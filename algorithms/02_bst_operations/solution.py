import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

KEYS = data["keys"]


class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None
        self.parent = None
        self.size = 1


def get_size(node):
    if node is None:
        return 0
    return node.size


def update_size(node):
    node.size = 1 + get_size(node.left) + get_size(node.right)


class BinarySearchTree:
    def __init__(self, keys=None):
        self.root = None
        if keys:
            for k in keys:
                self.insert(k)

    def __len__(self):
        return get_size(self.root)

    def search(self, key):
        node = self.root
        while node is not None:
            if key == node.key:
                return node
            if key < node.key:
                node = node.left
            else:
                node = node.right
        return None

    def insert(self, key):
        if self.search(key) is not None:
            return False
        new = Node(key)
        if self.root is None:
            self.root = new
            return True
        cur = self.root
        while True:
            cur.size += 1
            if key < cur.key:
                if cur.left is None:
                    cur.left = new
                    break
                cur = cur.left
            else:
                if cur.right is None:
                    cur.right = new
                    break
                cur = cur.right
        new.parent = cur
        return True

    def minimum(self, node):
        while node.left is not None:
            node = node.left
        return node

    def maximum(self, node):
        while node.right is not None:
            node = node.right
        return node

    def successor(self, node):
        if node.right is not None:
            return self.minimum(node.right)
        p = node.parent
        while p is not None and node == p.right:
            node = p
            p = p.parent
        return p

    def predecessor(self, node):
        if node.left is not None:
            return self.maximum(node.left)
        p = node.parent
        while p is not None and node == p.left:
            node = p
            p = p.parent
        return p

    # TODO: Сделай пересчет size вверх до корня после удаления
    def delete(self, key):
        node = self.search(key)
        if node is None:
            return False

        # два ребенка - берем следующий по порядку и удаляем его вместо node
        if node.left is not None and node.right is not None:
            nxt = self.minimum(node.right)
            node.key = nxt.key
            node = nxt

        if node.left is not None:
            child = node.left
        else:
            child = node.right

        p = node.parent
        if child is not None:
            child.parent = p
        if p is None:
            self.root = child
        elif p.left == node:
            p.left = child
        else:
            p.right = child

        while p is not None:
            update_size(p)
            p = p.parent
        return True

    def kth(self, i):
        if i < 0 or i >= len(self):
            raise IndexError("нет такого номера: " + str(i))
        node = self.root
        while True:
            left = get_size(node.left)
            if i < left:
                node = node.left
            elif i == left:
                return node
            else:
                i = i - left - 1
                node = node.right

    def inorder(self):
        res = []
        self._inorder(self.root, res)
        return res

    def _inorder(self, node, res):
        if node is None:
            return
        self._inorder(node.left, res)
        res.append(node.key)
        self._inorder(node.right, res)

    def height(self, node=None, first=True):
        if first:
            node = self.root
        if node is None:
            return 0
        return 1 + max(self.height(node.left, False), self.height(node.right, False))

    def print_tree(self, node=None, level=0, side="", first=True):
        if first:
            node = self.root
        if node is None:
            return
        print("    " * level + side + str(node.key))
        self.print_tree(node.left, level + 1, "L: ", False)
        self.print_tree(node.right, level + 1, "R: ", False)


if __name__ == "__main__":
    tree = BinarySearchTree(KEYS)
    print("ключи:", KEYS)
    tree.print_tree()
    print("inorder:", tree.inorder())
    print("высота:", tree.height())
    print("узлов:", len(tree))

    for i in range(len(tree)):
        print(i, "->", tree.kth(i).key)

    print("есть 12?", tree.search(12) is not None)
    print("есть 15?", tree.search(15) is not None)

    n = tree.search(11)
    print("после 11 идет", tree.successor(n).key)
    print("перед 11 идет", tree.predecessor(n).key)

    for k in data["delete"]:
        tree.delete(k)
        print("удалил", k, tree.inorder())
        print("  kth(0) =", tree.kth(0).key, " kth(last) =", tree.kth(len(tree) - 1).key)
    tree.print_tree()
