def count_routes(n):
    if n < 1:
        raise ValueError("n должно быть >= 1")
    dp = [0] * (n + 1)
    dp[1] = 1
    if n >= 2:
        dp[2] = 1
    for i in range(3, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    return dp[n], dp[1:]


# то же самое, только храним два последних числа
def count_routes_o1(n):
    if n < 1:
        raise ValueError("n должно быть >= 1")
    a = 0
    b = 1
    for i in range(n - 1):
        c = a + b
        a = b
        b = c
    return b


if __name__ == "__main__":
    ans, dp = count_routes(7)
    print("dp[1..7] =", dp)
    print("n = 7:", ans, "маршрутов")
    print("с памятью O(1):", count_routes_o1(7))
    print("dp[1] = 1 - уже стоим на месте")
    print("dp[2] = 1 - в пункт 2 можно только шагом из 1")
