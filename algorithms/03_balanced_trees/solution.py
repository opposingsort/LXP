class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None
        self.height = 1


def height(node):
    if node is None:
        return 0
    return node.height


def fix_height(node):
    node.height = 1 + max(height(node.left), height(node.right))


def get_balance(node):
    if node is None:
        return 0
    return height(node.left) - height(node.right)


def rotate_right(a):
    b = a.left
    a.left = b.right
    b.right = a
    fix_height(a)
    fix_height(b)
    return b


def rotate_left(a):
    b = a.right
    a.right = b.left
    b.left = a
    fix_height(a)
    fix_height(b)
    return b


# TODO: Сделай большой поворот (сначала ребенка, потом узел)
def rebalance(node):
    fix_height(node)
    b = get_balance(node)
    if b > 1:
        if get_balance(node.left) < 0:
            node.left = rotate_left(node.left)
        return rotate_right(node)
    if b < -1:
        if get_balance(node.right) > 0:
            node.right = rotate_right(node.right)
        return rotate_left(node)
    return node


def insert(node, key):
    if node is None:
        return Node(key)
    if key < node.key:
        node.left = insert(node.left, key)
    elif key > node.key:
        node.right = insert(node.right, key)
    else:
        return node
    return rebalance(node)


def min_node(node):
    while node.left is not None:
        node = node.left
    return node


def delete(node, key):
    if node is None:
        return None
    if key < node.key:
        node.left = delete(node.left, key)
    elif key > node.key:
        node.right = delete(node.right, key)
    else:
        if node.left is None:
            return node.right
        if node.right is None:
            return node.left
        m = min_node(node.right)
        node.key = m.key
        node.right = delete(node.right, m.key)
    return rebalance(node)


def search(node, key):
    while node is not None:
        if key == node.key:
            return node
        if key < node.key:
            node = node.left
        else:
            node = node.right
    return None


def inorder(node):
    if node is None:
        return []
    return inorder(node.left) + [node.key] + inorder(node.right)


def is_avl(node):
    if node is None:
        return True
    if abs(get_balance(node)) > 1:
        return False
    return is_avl(node.left) and is_avl(node.right)


def print_tree(node, level=0):
    if node is None:
        return
    print("    " * level + str(node.key) + " (h=" + str(node.height) + ", b=" + str(get_balance(node)) + ")")
    print_tree(node.left, level + 1)
    print_tree(node.right, level + 1)


# обычное BST без балансировки, чтобы сравнить высоту
class SimpleNode:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None


def simple_insert(node, key):
    if node is None:
        return SimpleNode(key)
    if key < node.key:
        node.left = simple_insert(node.left, key)
    else:
        node.right = simple_insert(node.right, key)
    return node


def simple_height(node):
    if node is None:
        return 0
    return 1 + max(simple_height(node.left), simple_height(node.right))


if __name__ == "__main__":
    keys = list(range(1, 16))
    root = None
    simple_root = None
    for k in keys:
        root = insert(root, k)
        simple_root = simple_insert(simple_root, k)

    print("вставили 1..15 по возрастанию")
    print("высота AVL:", height(root))
    print("высота обычного BST:", simple_height(simple_root))
    print_tree(root)

    for k in [8, 1, 2, 3]:
        root = delete(root, k)
    print("удалили 8, 1, 2, 3:", inorder(root))
    print("AVL?", is_avl(root), "высота:", height(root))
    print("есть 10?", search(root, 10) is not None)
    print("есть 8?", search(root, 8) is not None)
