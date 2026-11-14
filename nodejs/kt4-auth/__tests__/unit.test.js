const { signAccessToken, verifyAccessToken } = require('../src/utils/jwt')

test('jwt: в токене есть id и роль', () => {
  const token = signAccessToken({ id: 5, role: 'USER' })
  const payload = verifyAccessToken(token)
  expect(payload.sub).toBe(5)
  expect(payload.role).toBe('USER')
})

test('jwt: битый токен не проходит', () => {
  expect(() => verifyAccessToken('abc')).toThrow()
})
