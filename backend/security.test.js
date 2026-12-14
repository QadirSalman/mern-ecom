const test = require('node:test')
const assert = require('node:assert/strict')
const app = require('./index')
const User = require('./db/User')
const Product = require('./db/Product')

test('login, password migration and product access', async t => {
    let account
    t.mock.method(User, 'findOne', () => ({ select: async () => account }))
    t.mock.method(User, 'create', async data => (account = { ...data, _id: 'owner' }))
    const products = t.mock.method(Product, 'find', async () => [])
    const server = app.listen(0, '127.0.0.1')
    t.after(() => server.close())
    await require('node:events').once(server, 'listening')
    const request = (path, body, cookie = '') => fetch('http://127.0.0.1:' + server.address().port + path, {
        method: body ? 'POST' : 'GET',
        headers: { 'Content-Type': 'application/json', cookie },
        body: JSON.stringify(body)
    })
    const credentials = { email: 'test@example.com', password: 'test-only' }
    const signup = await request('/register', { ...credentials, name: 'Test' })
    assert.equal(signup.status, 200)
    assert.deepEqual(Object.keys(await signup.json()).sort(), ['_id', 'email', 'name'])
    assert.ok(account.passwordHash && !account.password)
    assert.equal((await request('/login', { email: credentials.email })).status, 400)
    assert.equal((await request('/login', { ...credentials, password: 'wrong' })).status, 401)
    const login = await request('/login', credentials)
    assert.equal(login.status, 200)
    const cookie = login.headers.get('set-cookie').split(';')[0]
    assert.equal((await request('/products')).status, 401)
    assert.equal((await request('/products', undefined, cookie)).status, 200)
    assert.deepEqual(products.mock.calls[0].arguments[0], { userId: 'owner' })
    account = { ...credentials, _id: 'legacy', save: t.mock.fn() }
    assert.equal((await request('/login', credentials)).status, 200)
    assert.ok(account.passwordHash && !account.password)
    assert.equal(account.save.mock.callCount(), 1)
})
