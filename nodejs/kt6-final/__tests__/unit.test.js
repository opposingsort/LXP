const { signAccessToken, verifyAccessToken } = require('../src/utils/jwt')

test('jwt: в токене есть id и роль', () => {
  const payload = verifyAccessToken(signAccessToken({ id: 3, role: 'ADMIN' }))
  expect(payload.sub).toBe(3)
  expect(payload.role).toBe('ADMIN')
})

test('jwt: битый токен не проходит', () => {
  expect(() => verifyAccessToken('abc')).toThrow()
})
